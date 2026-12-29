import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { DEFAULT_PLANS } from "@/lib/defaults";
import { FreeTrialClient } from "@/components/trial/FreeTrialClient";
import type { Membership, MembershipPlan } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "7-Day Free Trial",
  description:
    "Claim your completely free 7-day gym trial at Iron Rep Fitness. Full floor access, cardio deck, and basic guidance — no payment required.",
};

export default async function FreeTrialPage() {
  const configured = isSupabaseConfigured();
  const defaultTrial = DEFAULT_PLANS.find((p) => p.is_trial) ?? DEFAULT_PLANS[0];

  if (!configured) {
    return (
      <FreeTrialClient
        plan={defaultTrial}
        configured={false}
        user={null}
        existingTrial={null}
        hasActivePaidMembership={false}
        paidPlans={DEFAULT_PLANS.filter((p) => !p.is_trial)}
      />
    );
  }

  const supabase = createClient();
  const { data: planRow } = await supabase
    .from("membership_plans")
    .select(
      "id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, is_trial, sort_order"
    )
    .eq("is_trial", true)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  const { data: paidRows } = await supabase
    .from("membership_plans")
    .select(
      "id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, is_trial, sort_order"
    )
    .eq("is_trial", false)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <FreeTrialClient
        plan={(planRow as MembershipPlan) ?? defaultTrial}
        configured={true}
        user={null}
        existingTrial={null}
        hasActivePaidMembership={false}
        paidPlans={(paidRows ?? []) as MembershipPlan[]}
      />
    );
  }

  // Sweep overdue active memberships in the database before reading status
  await supabase.rpc("expire_overdue_memberships", { p_user_id: user.id });

  const [profileRes, trialRes, activePaidRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email, phone")
      .eq("id", user.id)
      .single(),
    supabase
      .from("memberships")
      .select(
        "id, membership_code, user_id, plan_id, status, is_trial, starts_at, expires_at, payment_id, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .eq("is_trial", true)
      .maybeSingle(),
    supabase
      .from("memberships")
      .select("id")
      .eq("user_id", user.id)
      .eq("is_trial", false)
      .eq("status", "active")
      .gt("expires_at", new Date().toISOString())
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <FreeTrialClient
      plan={(planRow as MembershipPlan) ?? defaultTrial}
      configured={true}
      user={{
        fullName:
          profileRes.data?.full_name ||
          (user.user_metadata?.full_name as string) ||
          user.email?.split("@")[0] ||
          "",
        email: profileRes.data?.email || user.email || "",
        phone:
          profileRes.data?.phone ||
          (user.user_metadata?.phone as string) ||
          "",
        emailVerified: Boolean(user.email_confirmed_at),
      }}
      existingTrial={(trialRes.data as Membership) ?? null}
      hasActivePaidMembership={Boolean(activePaidRes.data)}
      paidPlans={(paidRows ?? []) as MembershipPlan[]}
    />
  );
}
