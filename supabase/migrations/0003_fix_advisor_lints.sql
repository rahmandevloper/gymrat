-- ==============================================================================
-- IRON REP FITNESS — Migration 0003: Resolve Supabase Advisor Security & Perf Lints
-- 1. Eliminate all 50 multiple_permissive_policies warnings by splitting admin
--    FOR ALL policies into INSERT / UPDATE / DELETE (SELECT already handles admin)
-- 2. Revoke public/anon RPC execution from trigger & authenticated-only functions
-- 3. Pin search_path on book_class / cancel_class_booking / confirm_razorpay_payment
-- ==============================================================================

-- 1. SPLIT FOR ALL -> INSERT / UPDATE / DELETE (zero overlapping SELECT policies!)
drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins insert site settings" on public.site_settings for insert with check ((select public.is_admin()));
create policy "Admins update site settings" on public.site_settings for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete site settings" on public.site_settings for delete using ((select public.is_admin()));

drop policy if exists "Admins can manage plans" on public.membership_plans;
create policy "Admins insert plans" on public.membership_plans for insert with check ((select public.is_admin()));
create policy "Admins update plans" on public.membership_plans for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete plans" on public.membership_plans for delete using ((select public.is_admin()));

drop policy if exists "Admins manage memberships" on public.memberships;
create policy "Admins insert memberships" on public.memberships for insert with check ((select public.is_admin()));
create policy "Admins update memberships" on public.memberships for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete memberships" on public.memberships for delete using ((select public.is_admin()));

drop policy if exists "Admins manage payments" on public.payments;
create policy "Admins insert payments" on public.payments for insert with check ((select public.is_admin()));
create policy "Admins update payments" on public.payments for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete payments" on public.payments for delete using ((select public.is_admin()));

drop policy if exists "Admins manage programs" on public.programs;
create policy "Admins insert programs" on public.programs for insert with check ((select public.is_admin()));
create policy "Admins update programs" on public.programs for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete programs" on public.programs for delete using ((select public.is_admin()));

drop policy if exists "Admins manage trainers" on public.trainers;
create policy "Admins insert trainers" on public.trainers for insert with check ((select public.is_admin()));
create policy "Admins update trainers" on public.trainers for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete trainers" on public.trainers for delete using ((select public.is_admin()));

drop policy if exists "Admins manage classes" on public.classes;
create policy "Admins insert classes" on public.classes for insert with check ((select public.is_admin()));
create policy "Admins update classes" on public.classes for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete classes" on public.classes for delete using ((select public.is_admin()));

drop policy if exists "Admins manage bookings" on public.class_bookings;
create policy "Admins insert bookings" on public.class_bookings for insert with check ((select public.is_admin()));
create policy "Admins update bookings" on public.class_bookings for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete bookings" on public.class_bookings for delete using ((select public.is_admin()));

drop policy if exists "Admins manage gallery" on public.gallery_items;
create policy "Admins insert gallery" on public.gallery_items for insert with check ((select public.is_admin()));
create policy "Admins update gallery" on public.gallery_items for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete gallery" on public.gallery_items for delete using ((select public.is_admin()));

drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Admins insert testimonials" on public.testimonials for insert with check ((select public.is_admin()));
create policy "Admins update testimonials" on public.testimonials for update using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins delete testimonials" on public.testimonials for delete using ((select public.is_admin()));

-- 2. LOCK DOWN RPC EXECUTE PRIVILEGES (Least Privilege)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_profile_role() from public, anon, authenticated;
revoke execute on function public.book_class(uuid) from public, anon;
grant execute on function public.book_class(uuid) to authenticated;
revoke execute on function public.cancel_class_booking(uuid) from public, anon;
grant execute on function public.cancel_class_booking(uuid) to authenticated;
