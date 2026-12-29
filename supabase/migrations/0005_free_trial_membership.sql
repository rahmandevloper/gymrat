-- ==============================================================================
-- IRON REP FITNESS — Migration 0005: Free 7-Day Gym Trial Membership
-- 1. Allow price_inr = 0 on membership_plans (restricted to trial plans)
-- 2. Add is_trial boolean to membership_plans & memberships
-- 3. Enforce strict ONE TRIAL PER USER via partial unique index
-- 4. Seed '7-day-free-trial' plan (₹0, 7 days, 6 benefits)
-- 5. Add atomic claim_free_trial() RPC (verified auth, server-computed dates)
-- 6. Add expire_overdue_memberships() RPC (server-side expiry enforcement)
-- 7. Extend get_admin_dashboard_stats() with trial metrics & conversions
-- ==============================================================================

-- 1. Relax price_inr check to allow ₹0 for trial plans only
alter table public.membership_plans
  drop constraint if exists membership_plans_price_inr_check;

alter table public.membership_plans
  add column if not exists is_trial boolean not null default false;

alter table public.membership_plans
  add constraint membership_plans_price_check
  check (
    (is_trial = true and price_inr = 0)
    or (is_trial = false and price_inr > 0)
  );

-- 2. Mark trial rows on memberships
alter table public.memberships
  add column if not exists is_trial boolean not null default false;

-- Backfill safety (none should exist yet)
update public.memberships m
set is_trial = true
from public.membership_plans p
where m.plan_id = p.id
  and p.is_trial = true
  and m.is_trial = false;

-- 3. CRITICAL: Database-enforced ONE FREE TRIAL PER USER
create unique index if not exists idx_memberships_one_trial_per_user
  on public.memberships (user_id)
  where is_trial = true;

-- Partial index for admin trial management & expiry sweeps
create index if not exists idx_memberships_trials_status_expiry
  on public.memberships (status, expires_at desc)
  where is_trial = true;

-- Index for fast overdue membership expiration sweep
create index if not exists idx_memberships_active_overdue
  on public.memberships (expires_at)
  where status = 'active';

-- 4. Seed the 7-Day Free Trial plan alongside Starter, Pro & Elite
insert into public.membership_plans (
  slug,
  name,
  tagline,
  price_inr,
  duration_days,
  features,
  is_popular,
  is_active,
  is_trial,
  sort_order
)
values (
  '7-day-free-trial',
  '7-DAY FREE TRIAL',
  'Experience the full club floor risk-free for 7 days — no card required.',
  0,
  7,
  '[
    "Full gym access for 7 days",
    "Access to standard gym equipment",
    "Access to cardio area",
    "Basic workout guidance",
    "Experience the gym facilities",
    "No payment required"
  ]'::jsonb,
  false,
  true,
  true,
  0
)
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  price_inr = 0,
  duration_days = 7,
  features = excluded.features,
  is_trial = true,
  is_active = true,
  sort_order = 0;

-- 5. Backend expiry sweep RPC (marks overdue active memberships as 'expired')
create or replace function public.expire_overdue_memberships(p_user_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_updated integer;
begin
  -- Restrict non-admins calling directly to only their own records
  if (select auth.uid()) is not null
     and not public.is_admin()
     and (p_user_id is null or p_user_id <> (select auth.uid())) then
    p_user_id := (select auth.uid());
  end if;

  update public.memberships
  set status = 'expired',
      updated_at = now()
  where status = 'active'
    and expires_at <= now()
    and (p_user_id is null or user_id = p_user_id);

  get diagnostics v_updated = row_count;
  return v_updated;
end;
$$;

revoke all on function public.expire_overdue_memberships(uuid) from public, anon;
grant execute on function public.expire_overdue_memberships(uuid) to authenticated;

-- 6. Atomic, server-verified Free Trial claim RPC
create or replace function public.claim_free_trial(
  p_full_name text,
  p_phone text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email_confirmed timestamptz;
  v_plan public.membership_plans%rowtype;
  v_membership public.memberships%rowtype;
  v_clean_name text;
  v_clean_phone text;
  v_start timestamptz := now();
  v_end timestamptz;
begin
  if v_uid is null then
    raise exception 'Please sign in to claim your 7-day free trial.';
  end if;

  -- Require verified email account (Google OAuth accounts have email_confirmed_at set automatically)
  select email_confirmed_at into v_email_confirmed
  from auth.users
  where id = v_uid;

  if v_email_confirmed is null then
    raise exception 'Please verify your email address before activating your free trial.';
  end if;

  v_clean_name := trim(coalesce(p_full_name, ''));
  v_clean_phone := trim(coalesce(p_phone, ''));

  if char_length(v_clean_name) < 2 then
    raise exception 'Please enter your full name.';
  end if;

  if char_length(regexp_replace(v_clean_phone, '[^0-9]', '', 'g')) < 8 then
    raise exception 'Please enter a valid phone number.';
  end if;

  -- Sweep any overdue active memberships for this user first
  update public.memberships
  set status = 'expired', updated_at = now()
  where user_id = v_uid and status = 'active' and expires_at <= now();

  -- Lock profile row to serialize concurrent claim attempts from multiple devices
  perform 1 from public.profiles where id = v_uid for update;

  -- Strict one trial per user (backed also by unique partial index!)
  if exists (
    select 1 from public.memberships
    where user_id = v_uid and is_trial = true
  ) then
    raise exception 'You have already claimed your one-time 7-day free trial.';
  end if;

  -- Prevent claiming trial on top of an active paid membership
  if exists (
    select 1 from public.memberships
    where user_id = v_uid
      and is_trial = false
      and status = 'active'
      and expires_at > now()
  ) then
    raise exception 'You already have an active paid membership.';
  end if;

  -- Load active trial plan authoritatively from DB
  select * into v_plan
  from public.membership_plans
  where is_trial = true and is_active = true
  order by sort_order asc
  limit 1;

  if not found then
    raise exception 'The 7-day free trial plan is currently unavailable.';
  end if;

  -- Persist contact details on user profile (never touches role)
  update public.profiles
  set full_name = v_clean_name,
      phone = v_clean_phone,
      updated_at = now()
  where id = v_uid;

  v_start := now();
  v_end := v_start + make_interval(days => v_plan.duration_days);

  insert into public.memberships (
    membership_code,
    user_id,
    plan_id,
    status,
    is_trial,
    starts_at,
    expires_at,
    payment_id
  )
  values (
    public.generate_membership_code(),
    v_uid,
    v_plan.id,
    'active',
    true,
    v_start,
    v_end,
    null
  )
  returning * into v_membership;

  return jsonb_build_object(
    'membership_id', v_membership.id,
    'membership_code', v_membership.membership_code,
    'plan_name', v_plan.name,
    'status', v_membership.status,
    'is_trial', true,
    'starts_at', v_membership.starts_at,
    'expires_at', v_membership.expires_at,
    'duration_days', v_plan.duration_days
  );
exception
  when unique_violation then
    raise exception 'You have already claimed your one-time 7-day free trial.';
end;
$$;

revoke all on function public.claim_free_trial(text, text) from public, anon;
grant execute on function public.claim_free_trial(text, text) to authenticated;

-- 7. Extend get_admin_dashboard_stats() with trial analytics & conversions
create or replace function public.get_admin_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_total_members bigint;
  v_active_memberships bigint;
  v_total_revenue_paise bigint;
  v_new_registrations bigint;
  v_total_trials bigint;
  v_active_trials bigint;
  v_expired_trials bigint;
  v_revoked_trials bigint;
  v_trial_conversions bigint;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: administrator access required.';
  end if;

  select count(*) into v_total_members from public.profiles;

  select count(*) into v_active_memberships
  from public.memberships
  where status = 'active' and expires_at > now();

  select coalesce(sum(amount_paise), 0) into v_total_revenue_paise
  from public.payments
  where status = 'captured';

  select count(*) into v_new_registrations
  from public.profiles
  where created_at >= now() - interval '30 days';

  select count(*) into v_total_trials
  from public.memberships
  where is_trial = true;

  select count(*) into v_active_trials
  from public.memberships
  where is_trial = true and status = 'active' and expires_at > now();

  select count(*) into v_expired_trials
  from public.memberships
  where is_trial = true
    and status <> 'cancelled'
    and (status = 'expired' or expires_at <= now());

  select count(*) into v_revoked_trials
  from public.memberships
  where is_trial = true and status = 'cancelled';

  select count(distinct t.user_id) into v_trial_conversions
  from public.memberships t
  where t.is_trial = true
    and exists (
      select 1 from public.memberships paid
      where paid.user_id = t.user_id
        and paid.is_trial = false
    );

  return jsonb_build_object(
    'total_members', v_total_members,
    'active_memberships', v_active_memberships,
    'total_revenue_inr', (v_total_revenue_paise / 100.0),
    'new_registrations', v_new_registrations,
    'total_trials', v_total_trials,
    'active_trials', v_active_trials,
    'expired_trials', v_expired_trials,
    'revoked_trials', v_revoked_trials,
    'trial_conversions', v_trial_conversions
  );
end;
$$;

revoke all on function public.get_admin_dashboard_stats() from public, anon;
grant execute on function public.get_admin_dashboard_stats() to authenticated;

analyze public.membership_plans;
analyze public.memberships;
