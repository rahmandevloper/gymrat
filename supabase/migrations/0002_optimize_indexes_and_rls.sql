-- ==============================================================================
-- IRON REP FITNESS — Migration 0002: Postgres Query, Index & RLS Optimizations
-- Follows official Supabase Postgres Best Practices:
--   1. Drop redundant duplicate index (payments.razorpay_order_id)
--   2. Add missing foreign key indexes (10-100x faster JOINs & CASCADE)
--   3. Add partial, composite & covering indexes matching real app queries
--   4. Wrap auth.uid() / is_admin() in (select ...) for RLS InitPlan caching
--   5. Harden SECURITY DEFINER functions with explicit empty search_path
--   6. Add server-side get_admin_dashboard_stats() RPC for O(1) KPI loading
-- Safe to run multiple times (idempotent).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. DROP REDUNDANT / SUPERSEDED INDEXES
-- ------------------------------------------------------------------------------
-- razorpay_order_id already has a UNIQUE constraint B-tree index!
drop index if exists public.idx_payments_order;

-- Replaced by composite (status, created_at desc) and partial covering revenue index
drop index if exists public.idx_payments_status;

-- Replaced by partial active-only indexes matching real queries
drop index if exists public.idx_memberships_status;
drop index if exists public.idx_classes_date;

-- Replaced by partial admin lookup + full profile role checks
drop index if exists public.idx_profiles_role;

-- ------------------------------------------------------------------------------
-- 2. FOREIGN KEY INDEXES (prevent full table scans on JOINs & ON DELETE CASCADE)
-- ------------------------------------------------------------------------------
create index if not exists idx_memberships_plan_id
  on public.memberships (plan_id);

create index if not exists idx_memberships_payment_id
  on public.memberships (payment_id)
  where payment_id is not null;

create index if not exists idx_payments_plan_id
  on public.payments (plan_id);

create index if not exists idx_payments_membership_id
  on public.payments (membership_id)
  where membership_id is not null;

create index if not exists idx_classes_program_id
  on public.classes (program_id)
  where program_id is not null;

create index if not exists idx_classes_trainer_id
  on public.classes (trainer_id)
  where trainer_id is not null;

-- ------------------------------------------------------------------------------
-- 3. PARTIAL, COMPOSITE & COVERING INDEXES MATCHING APPLICATION QUERIES
-- ------------------------------------------------------------------------------
-- Fast is_admin() lookup (tiny partial index containing only admin rows)
create index if not exists idx_profiles_admins
  on public.profiles (id)
  where role = 'admin';

-- Admin member listing & 30-day new registration count
create index if not exists idx_profiles_created_at
  on public.profiles (created_at desc);

-- Active memberships by user ordered by expiry (used by checkout renewal & RPC)
create index if not exists idx_memberships_user_active_expiry
  on public.memberships (user_id, expires_at desc)
  where status = 'active';

-- Admin active membership count (covering index-only scan)
create index if not exists idx_memberships_active_expiry
  on public.memberships (expires_at)
  include (user_id, plan_id)
  where status = 'active';

-- Payments: admin filter by status + newest first
create index if not exists idx_payments_status_created
  on public.payments (status, created_at desc);

-- Payments: revenue aggregation (covering index-only scan on captured only)
create index if not exists idx_payments_captured_revenue
  on public.payments (created_at desc)
  include (amount_paise)
  where status = 'captured';

-- Public upcoming class schedule (partial active + date/time order)
create index if not exists idx_classes_active_schedule
  on public.classes (class_date asc, start_time asc)
  where is_active = true;

-- Class bookings: dashboard confirmed bookings (partial covering index)
create index if not exists idx_class_bookings_user_confirmed
  on public.class_bookings (user_id, created_at desc)
  include (class_id)
  where status = 'confirmed';

-- Class bookings: admin confirmed bookings feed
create index if not exists idx_class_bookings_confirmed_created
  on public.class_bookings (created_at desc)
  where status = 'confirmed';

-- Public catalog tables: active-only sorted reads
create index if not exists idx_membership_plans_active_sort
  on public.membership_plans (sort_order asc)
  where is_active = true;

create index if not exists idx_programs_active_sort
  on public.programs (sort_order asc)
  where is_active = true;

create index if not exists idx_trainers_active_sort
  on public.trainers (sort_order asc)
  where is_active = true;

create index if not exists idx_gallery_items_active_sort
  on public.gallery_items (sort_order asc)
  where is_active = true;

create index if not exists idx_testimonials_active_sort
  on public.testimonials (sort_order asc)
  where is_active = true;

-- Enquiries: admin status filter + newest first
create index if not exists idx_enquiries_status_created
  on public.enquiries (status, created_at desc);

create index if not exists idx_enquiries_created_at
  on public.enquiries (created_at desc);

-- ------------------------------------------------------------------------------
-- 4. HARDEN FUNCTIONS WITH IMMUTABLE EMPTY SEARCH_PATH + INITPLAN auth.uid()
-- ------------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.generate_membership_code()
returns text
language plpgsql
set search_path = public, extensions
as $$
declare
  v_code text;
begin
  loop
    v_code := 'IRF-' || to_char(now(), 'YYYY') || '-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));
    exit when not exists (select 1 from public.memberships where membership_code = v_code);
  end loop;
  return v_code;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if (select auth.uid()) is not null and not public.is_admin() then
      raise exception 'Forbidden: only administrators can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

-- ------------------------------------------------------------------------------
-- 5. OPTIMIZE ALL RLS POLICIES (Wrap auth.uid() & is_admin() in SELECT InitPlan)
-- ------------------------------------------------------------------------------

-- PROFILES
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using ((select auth.uid()) = id or (select public.is_admin()));

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using ((select auth.uid()) = id or (select public.is_admin()))
  with check ((select auth.uid()) = id or (select public.is_admin()));

drop policy if exists "Admins can delete profiles" on public.profiles;
create policy "Admins can delete profiles" on public.profiles
  for delete using ((select public.is_admin()));

-- SITE SETTINGS
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings" on public.site_settings
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- MEMBERSHIP PLANS
drop policy if exists "Public can read active plans" on public.membership_plans;
create policy "Public can read active plans" on public.membership_plans
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins can manage plans" on public.membership_plans;
create policy "Admins can manage plans" on public.membership_plans
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- MEMBERSHIPS
drop policy if exists "Users read own memberships" on public.memberships;
create policy "Users read own memberships" on public.memberships
  for select using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Admins manage memberships" on public.memberships;
create policy "Admins manage memberships" on public.memberships
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- PAYMENTS
drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments" on public.payments
  for select using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Admins manage payments" on public.payments;
create policy "Admins manage payments" on public.payments
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- PROGRAMS
drop policy if exists "Public can read active programs" on public.programs;
create policy "Public can read active programs" on public.programs
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins manage programs" on public.programs;
create policy "Admins manage programs" on public.programs
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- TRAINERS
drop policy if exists "Public can read active trainers" on public.trainers;
create policy "Public can read active trainers" on public.trainers
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins manage trainers" on public.trainers;
create policy "Admins manage trainers" on public.trainers
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- CLASSES
drop policy if exists "Public can read active classes" on public.classes;
create policy "Public can read active classes" on public.classes
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins manage classes" on public.classes;
create policy "Admins manage classes" on public.classes
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- CLASS BOOKINGS
drop policy if exists "Users read own bookings" on public.class_bookings;
create policy "Users read own bookings" on public.class_bookings
  for select using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Admins manage bookings" on public.class_bookings;
create policy "Admins manage bookings" on public.class_bookings
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- GALLERY
drop policy if exists "Public can read active gallery" on public.gallery_items;
create policy "Public can read active gallery" on public.gallery_items
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins manage gallery" on public.gallery_items;
create policy "Admins manage gallery" on public.gallery_items
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- TESTIMONIALS
drop policy if exists "Public can read active testimonials" on public.testimonials;
create policy "Public can read active testimonials" on public.testimonials
  for select using (is_active = true or (select public.is_admin()));

drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Admins manage testimonials" on public.testimonials
  for all using ((select public.is_admin())) with check ((select public.is_admin()));

-- ENQUIRIES
drop policy if exists "Admins read enquiries" on public.enquiries;
create policy "Admins read enquiries" on public.enquiries
  for select using ((select public.is_admin()));

drop policy if exists "Admins update enquiries" on public.enquiries;
create policy "Admins update enquiries" on public.enquiries
  for update using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins delete enquiries" on public.enquiries;
create policy "Admins delete enquiries" on public.enquiries
  for delete using ((select public.is_admin()));

-- ------------------------------------------------------------------------------
-- 6. SERVER-SIDE ADMIN KPI AGGREGATION RPC (eliminates unbounded table scans)
-- ------------------------------------------------------------------------------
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

  return jsonb_build_object(
    'total_members', v_total_members,
    'active_memberships', v_active_memberships,
    'total_revenue_inr', (v_total_revenue_paise / 100.0),
    'new_registrations', v_new_registrations
  );
end;
$$;

revoke all on function public.get_admin_dashboard_stats() from public, anon;
grant execute on function public.get_admin_dashboard_stats() to authenticated;

-- ------------------------------------------------------------------------------
-- 7. UPDATE PLANNER STATISTICS
-- ------------------------------------------------------------------------------
analyze public.profiles;
analyze public.memberships;
analyze public.payments;
analyze public.classes;
analyze public.class_bookings;
analyze public.enquiries;
analyze public.membership_plans;
analyze public.programs;
analyze public.trainers;
analyze public.gallery_items;
analyze public.testimonials;

-- ------------------------------------------------------------------------------
-- DIAGNOSTIC VERIFICATION QUERIES (run separately in SQL Editor after seeding)
-- ------------------------------------------------------------------------------
-- Verify zero unindexed foreign keys remain in public schema:
-- select conrelid::regclass as table_name, a.attname as fk_column
-- from pg_constraint c
-- join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any(c.conkey)
-- where c.contype = 'f' and c.connamespace = 'public'::regnamespace
--   and not exists (
--     select 1 from pg_index i
--     where i.indrelid = c.conrelid and a.attnum = i.indkey[0]
--   );
