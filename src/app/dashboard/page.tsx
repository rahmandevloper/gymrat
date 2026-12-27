import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import type {
  ClassBooking,
  Membership,
  Payment,
  Profile,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Member Dashboard",
};

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login?next=/dashboard");
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [profileRes, membershipsRes, paymentsRes, bookingsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email, phone, avatar_url, role, created_at, updated_at")
        .eq("id", user.id)
        .single(),
      supabase
        .from("memberships")
        .select(
          "id, membership_code, user_id, plan_id, status, starts_at, expires_at, payment_id, created_at, updated_at, plan:membership_plans(id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, sort_order)"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("payments")
        .select(
          "id, user_id, plan_id, membership_id, razorpay_order_id, razorpay_payment_id, amount_paise, currency, status, method, receipt_number, error_description, created_at, updated_at, plan:membership_plans(id, name, slug, price_inr, duration_days), membership:memberships(id, membership_code, status, starts_at, expires_at)"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("class_bookings")
        .select(
          "id, class_id, user_id, status, created_at, gym_class:classes(id, title, program_id, trainer_id, description, class_date, start_time, duration_minutes, capacity, booked_count, location_room, is_active, trainer:trainers(id, name, specialization, image_url), program:programs(id, title, slug))"
        )
        .eq("user_id", user.id)
        .eq("status", "confirmed")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

  const fallbackProfile: Profile = {
    id: user.id,
    full_name:
      (user.user_metadata?.full_name as string) ||
      user.email?.split("@")[0] ||
      "Member",
    email: user.email ?? "",
    phone: (user.user_metadata?.phone as string) || null,
    avatar_url: (user.user_metadata?.avatar_url as string) || null,
    role: "member",
    created_at: user.created_at,
    updated_at: user.created_at,
  };

  return (
    <DashboardClient
      profile={(profileRes.data as Profile) ?? fallbackProfile}
      memberships={(membershipsRes.data ?? []) as unknown as Membership[]}
      payments={(paymentsRes.data ?? []) as unknown as Payment[]}
      bookings={(bookingsRes.data ?? []) as unknown as ClassBooking[]}
    />
  );
}
