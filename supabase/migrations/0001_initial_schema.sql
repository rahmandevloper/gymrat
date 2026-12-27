-- ==============================================================================
-- IRON REP FITNESS — Complete PostgreSQL Schema, RLS & Atomic RPCs
-- Run this in Supabase Dashboard -> SQL Editor (or via supabase db push)
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  phone text,
  avatar_url text,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (lower(email));
create index if not exists idx_profiles_role on public.profiles (role);

-- Auto-update updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper: check if current authenticated user is an admin (no RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Prevent non-admin users from escalating their own role via UPDATE
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    -- Allow service_role (SQL Editor / backend) where auth.uid() is null, or explicit admin
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Forbidden: only administrators can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_role on public.profiles;
create trigger trg_protect_profile_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Auto-create profile when a new user signs up (Email/Password OR Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, avatar_url, role)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      split_part(coalesce(new.email, 'member'), '@', 1)
    ),
    coalesce(new.email, ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    coalesce(
      new.raw_user_meta_data ->> 'avatar_url',
      new.raw_user_meta_data ->> 'picture'
    ),
    'member'
  )
  on conflict (id) do update
  set
    full_name = case
      when public.profiles.full_name = '' then excluded.full_name
      else public.profiles.full_name
    end,
    avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 2. SITE SETTINGS (CMS-editable Hero, About, Stats, Contact, Footer)
-- ------------------------------------------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. MEMBERSHIP PLANS
-- ------------------------------------------------------------------------------
create table if not exists public.membership_plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tagline text,
  price_inr integer not null check (price_inr > 0),
  duration_days integer not null default 30 check (duration_days > 0),
  features jsonb not null default '[]'::jsonb,
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_membership_plans_updated_at on public.membership_plans;
create trigger trg_membership_plans_updated_at
  before update on public.membership_plans
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. MEMBERSHIPS
-- ------------------------------------------------------------------------------
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  membership_code text unique not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.membership_plans (id) on delete restrict,
  status text not null default 'pending' check (status in ('active', 'expired', 'cancelled', 'pending')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  payment_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_memberships_user on public.memberships (user_id, created_at desc);
create index if not exists idx_memberships_status on public.memberships (status);

drop trigger if exists trg_memberships_updated_at on public.memberships;
create trigger trg_memberships_updated_at
  before update on public.memberships
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. PAYMENTS (Razorpay Orders & Verified Transactions)
-- ------------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.membership_plans (id) on delete restrict,
  membership_id uuid references public.memberships (id) on delete set null,
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  razorpay_signature text,
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR',
  status text not null default 'created' check (status in ('created', 'pending', 'captured', 'failed', 'refunded')),
  method text,
  receipt_number text unique,
  error_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_user on public.payments (user_id, created_at desc);
create index if not exists idx_payments_status on public.payments (status);
create index if not exists idx_payments_order on public.payments (razorpay_order_id);

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- Link memberships.payment_id FK cleanly
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'fk_memberships_payment'
  ) then
    alter table public.memberships
      add constraint fk_memberships_payment
      foreign key (payment_id) references public.payments (id) on delete set null;
  end if;
end $$;

-- ------------------------------------------------------------------------------
-- 6. PROGRAMS
-- ------------------------------------------------------------------------------
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  short_description text not null,
  full_description text not null,
  image_url text not null,
  difficulty text not null default 'All Levels',
  duration_label text not null default '60 Min',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 7. TRAINERS
-- ------------------------------------------------------------------------------
create table if not exists public.trainers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialization text not null,
  experience text not null,
  bio text not null,
  image_url text,
  certifications jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_trainers_updated_at on public.trainers;
create trigger trg_trainers_updated_at
  before update on public.trainers
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. CLASSES & CLASS BOOKINGS
-- ------------------------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  program_id uuid references public.programs (id) on delete set null,
  trainer_id uuid references public.trainers (id) on delete set null,
  description text,
  class_date date not null,
  start_time time not null,
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  capacity integer not null check (capacity > 0),
  booked_count integer not null default 0 check (booked_count >= 0 and booked_count <= capacity),
  location_room text not null default 'Main Studio',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_classes_date on public.classes (class_date, start_time);

drop trigger if exists trg_classes_updated_at on public.classes;
create trigger trg_classes_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

create table if not exists public.class_bookings (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (class_id, user_id)
);

create index if not exists idx_class_bookings_user on public.class_bookings (user_id, created_at desc);

-- ------------------------------------------------------------------------------
-- 9. GALLERY ITEMS
-- ------------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Gym Interior',
  image_url text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 10. TESTIMONIALS
-- ------------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  member_name text not null,
  role_or_goal text,
  rating integer not null default 5 check (rating between 1 and 5),
  review text not null,
  avatar_url text,
  is_demo boolean not null default true,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 11. CONTACT ENQUIRIES
-- ------------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ==============================================================================
-- ATOMIC BUSINESS LOGIC RPCs
-- ==============================================================================

-- Unique membership code generator: IRF-YYYY-XXXXXX
create or replace function public.generate_membership_code()
returns text
language plpgsql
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

-- Atomic, idempotent payment confirmation (CALL ONLY from backend service_role!)
create or replace function public.confirm_razorpay_payment(
  p_order_id text,
  p_payment_id text,
  p_signature text,
  p_method text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public.payments%rowtype;
  v_plan public.membership_plans%rowtype;
  v_membership public.memberships%rowtype;
  v_start timestamptz := now();
  v_end timestamptz;
  v_existing_active public.memberships%rowtype;
begin
  select * into v_payment
  from public.payments
  where razorpay_order_id = p_order_id
  for update;

  if not found then
    raise exception 'Payment order not found.';
  end if;

  -- Idempotency: if already captured, return existing membership without duplicating
  if v_payment.status = 'captured' and v_payment.membership_id is not null then
    select * into v_membership from public.memberships where id = v_payment.membership_id;
    return jsonb_build_object(
      'already_processed', true,
      'payment_id', v_payment.id,
      'membership_id', v_membership.id,
      'membership_code', v_membership.membership_code,
      'starts_at', v_membership.starts_at,
      'expires_at', v_membership.expires_at,
      'receipt_number', v_payment.receipt_number
    );
  end if;

  -- Guard against reusing the same Razorpay payment ID across two different orders
  if exists (
    select 1 from public.payments
    where razorpay_payment_id = p_payment_id
      and id <> v_payment.id
  ) then
    raise exception 'Duplicate Razorpay payment ID detected.';
  end if;

  select * into v_plan from public.membership_plans where id = v_payment.plan_id;
  if not found then
    raise exception 'Membership plan not found.';
  end if;

  -- If user has an active future membership, extend seamlessly from current expiry
  select * into v_existing_active
  from public.memberships
  where user_id = v_payment.user_id
    and status = 'active'
    and expires_at > now()
  order by expires_at desc
  limit 1;

  if found and v_existing_active.plan_id = v_plan.id then
    v_start := v_existing_active.starts_at;
    v_end := v_existing_active.expires_at + make_interval(days => v_plan.duration_days);
    update public.memberships
    set expires_at = v_end,
        payment_id = v_payment.id,
        updated_at = now()
    where id = v_existing_active.id
    returning * into v_membership;
  else
    v_start := now();
    v_end := now() + make_interval(days => v_plan.duration_days);

    -- Mark previous active plan expired when switching plans
    update public.memberships
    set status = 'expired', updated_at = now()
    where user_id = v_payment.user_id and status = 'active';

    insert into public.memberships (
      membership_code, user_id, plan_id, status, starts_at, expires_at, payment_id
    )
    values (
      public.generate_membership_code(),
      v_payment.user_id,
      v_plan.id,
      'active',
      v_start,
      v_end,
      v_payment.id
    )
    returning * into v_membership;
  end if;

  update public.payments
  set razorpay_payment_id = p_payment_id,
      razorpay_signature = p_signature,
      method = coalesce(p_method, method),
      status = 'captured',
      membership_id = v_membership.id,
      error_description = null,
      updated_at = now()
  where id = v_payment.id;

  return jsonb_build_object(
    'already_processed', false,
    'payment_id', v_payment.id,
    'membership_id', v_membership.id,
    'membership_code', v_membership.membership_code,
    'starts_at', v_membership.starts_at,
    'expires_at', v_membership.expires_at,
    'receipt_number', v_payment.receipt_number
  );
end;
$$;

-- Restrict confirm_razorpay_payment strictly to service_role!
revoke all on function public.confirm_razorpay_payment(text, text, text, text) from public;
revoke all on function public.confirm_razorpay_payment(text, text, text, text) from anon;
revoke all on function public.confirm_razorpay_payment(text, text, text, text) from authenticated;

-- Atomic class booking RPC (prevents duplicates & overbooking via row lock)
create or replace function public.book_class(p_class_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_class public.classes%rowtype;
  v_existing public.class_bookings%rowtype;
  v_booking public.class_bookings%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required to book a class.';
  end if;

  select * into v_class
  from public.classes
  where id = p_class_id and is_active = true
  for update;

  if not found then
    raise exception 'Class not found or inactive.';
  end if;

  if (v_class.class_date + v_class.start_time) < (now() at time zone 'Asia/Kolkata') - interval '5 minutes' then
    raise exception 'This class session has already started or passed.';
  end if;

  select * into v_existing
  from public.class_bookings
  where class_id = p_class_id and user_id = v_uid
  for update;

  if found and v_existing.status = 'confirmed' then
    raise exception 'You have already booked this class.';
  end if;

  if v_class.booked_count >= v_class.capacity then
    raise exception 'This class is full. Please choose another session.';
  end if;

  if found and v_existing.status = 'cancelled' then
    update public.class_bookings
    set status = 'confirmed', created_at = now()
    where id = v_existing.id
    returning * into v_booking;
  else
    insert into public.class_bookings (class_id, user_id, status)
    values (p_class_id, v_uid, 'confirmed')
    returning * into v_booking;
  end if;

  update public.classes
  set booked_count = booked_count + 1
  where id = p_class_id;

  return jsonb_build_object(
    'booking_id', v_booking.id,
    'class_id', v_booking.class_id,
    'status', v_booking.status
  );
end;
$$;

grant execute on function public.book_class(uuid) to authenticated;

-- Atomic cancel booking RPC
create or replace function public.cancel_class_booking(p_booking_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_booking public.class_bookings%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required.';
  end if;

  select * into v_booking
  from public.class_bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found.';
  end if;

  if v_booking.user_id <> v_uid and not public.is_admin() then
    raise exception 'Forbidden: you can only cancel your own booking.';
  end if;

  if v_booking.status = 'cancelled' then
    return jsonb_build_object('booking_id', v_booking.id, 'status', 'cancelled');
  end if;

  update public.class_bookings
  set status = 'cancelled'
  where id = v_booking.id;

  update public.classes
  set booked_count = greatest(booked_count - 1, 0)
  where id = v_booking.class_id;

  return jsonb_build_object('booking_id', v_booking.id, 'status', 'cancelled');
end;
$$;

grant execute on function public.cancel_class_booking(uuid) to authenticated;

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.membership_plans enable row level security;
alter table public.memberships enable row level security;
alter table public.payments enable row level security;
alter table public.programs enable row level security;
alter table public.trainers enable row level security;
alter table public.classes enable row level security;
alter table public.class_bookings enable row level security;
alter table public.gallery_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.enquiries enable row level security;

-- PROFILES
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());
create policy "Admins can delete profiles" on public.profiles
  for delete using (public.is_admin());

-- SITE SETTINGS
create policy "Public can read site settings" on public.site_settings
  for select using (true);
create policy "Admins can manage site settings" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- MEMBERSHIP PLANS
create policy "Public can read active plans" on public.membership_plans
  for select using (is_active = true or public.is_admin());
create policy "Admins can manage plans" on public.membership_plans
  for all using (public.is_admin()) with check (public.is_admin());

-- MEMBERSHIPS (users read own; only backend/admin write)
create policy "Users read own memberships" on public.memberships
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage memberships" on public.memberships
  for all using (public.is_admin()) with check (public.is_admin());

-- PAYMENTS (users read own; only backend/admin write)
create policy "Users read own payments" on public.payments
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage payments" on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

-- PROGRAMS
create policy "Public can read active programs" on public.programs
  for select using (is_active = true or public.is_admin());
create policy "Admins manage programs" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());

-- TRAINERS
create policy "Public can read active trainers" on public.trainers
  for select using (is_active = true or public.is_admin());
create policy "Admins manage trainers" on public.trainers
  for all using (public.is_admin()) with check (public.is_admin());

-- CLASSES
create policy "Public can read active classes" on public.classes
  for select using (is_active = true or public.is_admin());
create policy "Admins manage classes" on public.classes
  for all using (public.is_admin()) with check (public.is_admin());

-- CLASS BOOKINGS (writes happen via atomic RPCs; reads scoped to owner/admin)
create policy "Users read own bookings" on public.class_bookings
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage bookings" on public.class_bookings
  for all using (public.is_admin()) with check (public.is_admin());

-- GALLERY
create policy "Public can read active gallery" on public.gallery_items
  for select using (is_active = true or public.is_admin());
create policy "Admins manage gallery" on public.gallery_items
  for all using (public.is_admin()) with check (public.is_admin());

-- TESTIMONIALS
create policy "Public can read active testimonials" on public.testimonials
  for select using (is_active = true or public.is_admin());
create policy "Admins manage testimonials" on public.testimonials
  for all using (public.is_admin()) with check (public.is_admin());

-- ENQUIRIES (public can insert; only admins can view/update/delete)
create policy "Anyone can submit enquiry" on public.enquiries
  for insert with check (true);
create policy "Admins read enquiries" on public.enquiries
  for select using (public.is_admin());
create policy "Admins update enquiries" on public.enquiries
  for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete enquiries" on public.enquiries
  for delete using (public.is_admin());
