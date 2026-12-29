import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { DEFAULT_SITE_SETTINGS } from "@/lib/defaults";
import { AdminClient } from "@/components/admin/AdminClient";
import type {
  ClassBooking,
  Enquiry,
  GalleryItem,
  GymClass,
  Membership,
  MembershipPlan,
  Payment,
  Profile,
  Program,
  SiteSettingsBundle,
  Testimonial,
  Trainer,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?next=/admin");
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  const { data: myProfile } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .single();

  if (myProfile?.role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  // Sweep overdue memberships in Postgres before loading admin metrics/records
  await supabase.rpc("expire_overdue_memberships");

  const [
    statsRes,
    profilesRes,
    membershipsRes,
    plansRes,
    paymentsRes,
    programsRes,
    trainersRes,
    classesRes,
    bookingsRes,
    enquiriesRes,
    settingsRes,
    galleryRes,
    testimonialsRes,
  ] = await Promise.all([
    supabase.rpc("get_admin_dashboard_stats"),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url, role, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("memberships")
      .select(
        "id, membership_code, user_id, plan_id, status, is_trial, starts_at, expires_at, payment_id, created_at, updated_at, plan:membership_plans(id, name, slug, price_inr, duration_days, is_trial), profile:profiles(id, full_name, email, phone)"
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("membership_plans")
      .select(
        "id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, is_trial, sort_order, created_at, updated_at"
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("payments")
      .select(
        "id, user_id, plan_id, membership_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, status, method, receipt_number, error_description, created_at, updated_at, plan:membership_plans(id, name, slug, price_inr, duration_days), profile:profiles(id, full_name, email, phone), membership:memberships(id, membership_code, status, starts_at, expires_at)"
      )
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("programs")
      .select(
        "id, slug, title, short_description, full_description, image_url, difficulty, duration_label, sort_order, is_active"
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("trainers")
      .select(
        "id, name, specialization, experience, bio, image_url, certifications, sort_order, is_active"
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("classes")
      .select(
        "id, title, program_id, trainer_id, description, class_date, start_time, duration_minutes, capacity, booked_count, location_room, is_active, trainer:trainers(id, name, specialization, image_url), program:programs(id, title, slug)"
      )
      .order("class_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(100),
    supabase
      .from("class_bookings")
      .select(
        "id, class_id, user_id, status, created_at, gym_class:classes(id, title, class_date, start_time), profile:profiles(id, full_name, email)"
      )
      .eq("status", "confirmed")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("enquiries")
      .select("id, name, email, phone, message, status, admin_notes, created_at, updated_at")
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("site_settings").select("key, value"),
    supabase
      .from("gallery_items")
      .select("id, title, category, image_url, sort_order, is_active")
      .order("sort_order", { ascending: true }),
    supabase
      .from("testimonials")
      .select(
        "id, member_name, role_or_goal, rating, review, avatar_url, is_demo, sort_order, is_active"
      )
      .order("sort_order", { ascending: true }),
  ]);

  const serverStats =
    statsRes.data && typeof statsRes.data === "object"
      ? (statsRes.data as {
          total_members: number;
          active_memberships: number;
          total_revenue_inr: number;
          new_registrations: number;
          total_trials?: number;
          active_trials?: number;
          expired_trials?: number;
          revoked_trials?: number;
          trial_conversions?: number;
        })
      : null;

  const settings: SiteSettingsBundle = {
    hero: { ...DEFAULT_SITE_SETTINGS.hero },
    about: { ...DEFAULT_SITE_SETTINGS.about },
    contact: { ...DEFAULT_SITE_SETTINGS.contact },
  };
  for (const row of settingsRes.data ?? []) {
    if (row.key === "hero" && row.value) {
      settings.hero = { ...settings.hero, ...row.value };
    }
    if (row.key === "about" && row.value) {
      settings.about = { ...settings.about, ...row.value };
    }
    if (row.key === "contact" && row.value) {
      settings.contact = { ...settings.contact, ...row.value };
    }
  }

  return (
    <AdminClient
      adminName={myProfile.full_name || "Admin"}
      serverStats={serverStats}
      initialMembers={(profilesRes.data ?? []) as Profile[]}
      initialMemberships={(membershipsRes.data ?? []) as unknown as Membership[]}
      initialPlans={(plansRes.data ?? []) as MembershipPlan[]}
      initialPayments={(paymentsRes.data ?? []) as unknown as Payment[]}
      programs={(programsRes.data ?? []) as Program[]}
      initialTrainers={(trainersRes.data ?? []) as Trainer[]}
      initialClasses={(classesRes.data ?? []) as unknown as GymClass[]}
      initialBookings={(bookingsRes.data ?? []) as unknown as ClassBooking[]}
      initialEnquiries={(enquiriesRes.data ?? []) as Enquiry[]}
      initialSettings={settings}
      initialGallery={(galleryRes.data ?? []) as GalleryItem[]}
      initialTestimonials={(testimonialsRes.data ?? []) as Testimonial[]}
    />
  );
}
