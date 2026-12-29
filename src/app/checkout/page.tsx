import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isRazorpayConfigured, isSupabaseConfigured } from "@/lib/utils";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import type { MembershipPlan } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: { plan?: string };
}) {
  const planSlug = searchParams.plan || "pro";

  if (planSlug === "7-day-free-trial") {
    redirect("/free-trial");
  }

  if (!isSupabaseConfigured()) {
    redirect(`/login?next=${encodeURIComponent(`/checkout?plan=${planSlug}`)}`);
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/checkout?plan=${planSlug}`)}`);
  }

  const { data: plans } = await supabase
    .from("membership_plans")
    .select(
      "id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, is_trial, sort_order"
    )
    .eq("is_active", true)
    .eq("is_trial", false)
    .order("sort_order", { ascending: true });

  const activePlans = (plans ?? []) as MembershipPlan[];
  const selectedPlan =
    activePlans.find((p) => p.slug === planSlug) ?? activePlans[0] ?? null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, phone")
    .eq("id", user.id)
    .single();

  return (
    <CheckoutClient
      plans={activePlans}
      initialPlan={selectedPlan}
      user={{
        fullName: profile?.full_name || user.user_metadata?.full_name || "Member",
        email: profile?.email || user.email || "",
        phone: profile?.phone || "",
      }}
      razorpayConfigured={isRazorpayConfigured()}
    />
  );
}
