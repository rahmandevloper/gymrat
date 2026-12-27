-- ==============================================================================
-- IRON REP FITNESS — Migration 0004: Explicit Least-Privilege Data API Grants
-- Modern Supabase projects do not always auto-grant public table privileges
-- to anon/authenticated. RLS policies remain strictly enforced on every table.
-- ==============================================================================

grant usage on schema public to anon, authenticated;

-- Public catalog & CMS tables (anon: read-only; authenticated: RLS-gated admin writes)
grant select on
  public.site_settings,
  public.membership_plans,
  public.programs,
  public.trainers,
  public.classes,
  public.gallery_items,
  public.testimonials
to anon;

grant select, insert, update, delete on
  public.site_settings,
  public.membership_plans,
  public.programs,
  public.trainers,
  public.classes,
  public.gallery_items,
  public.testimonials
to authenticated;

-- Enquiries (anyone can submit; only admins can read/update/delete via RLS)
grant insert on public.enquiries to anon;
grant select, insert, update, delete on public.enquiries to authenticated;

-- Private member & transactional tables (NO anon access!)
grant select, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on
  public.memberships,
  public.payments,
  public.class_bookings
to authenticated;

-- Ensure schema cache reloads cleanly for PostgREST
notify pgrst, 'reload schema';
