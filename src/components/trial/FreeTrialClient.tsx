"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate, formatINR } from "@/lib/utils";
import type { Membership, MembershipPlan } from "@/lib/types";

interface FreeTrialClientProps {
  plan: MembershipPlan;
  configured: boolean;
  user: {
    fullName: string;
    email: string;
    phone: string;
    emailVerified: boolean;
  } | null;
  existingTrial: Membership | null;
  hasActivePaidMembership: boolean;
  paidPlans: MembershipPlan[];
}

interface ActivatedTrial {
  membership_code: string;
  plan_name: string;
  status: string;
  starts_at: string;
  expires_at: string;
  duration_days: number;
}

function getDaysRemaining(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function FreeTrialClient({
  plan,
  configured,
  user,
  existingTrial,
  hasActivePaidMembership,
  paidPlans,
}: FreeTrialClientProps) {
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activated, setActivated] = useState<ActivatedTrial | null>(null);
  const { notify } = useToast();

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/trial/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, phone }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Could not activate your free trial.");
        notify(data.error || "Could not activate your free trial.", "error");
        return;
      }

      setActivated(data.trial);
      notify("Your 7-Day Free Trial is now active!", "success");
    } catch {
      setErrorMsg("Network error. Please try again.");
      notify("Network error. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  const renderPaidUpgradeStrip = () => {
    if (paidPlans.length === 0) return null;
    return (
      <div className="mt-8 border-t border-white/[0.08] pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-lime-iron">
          Upgrade Anytime — Zero Auto-Charge
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {paidPlans.map((p) => (
            <Link
              key={p.id}
              href={`/checkout?plan=${encodeURIComponent(p.slug)}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-lime-iron/50"
            >
              <p className="font-display text-lg font-bold uppercase text-white">
                {p.name}
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-lime-iron">
                {formatINR(p.price_inr)} / mo
              </p>
            </Link>
          ))}
        </div>
      </div>
    );
  };

  if (activated) {
    return (
      <div className="min-h-[100svh] bg-obsidian py-12 sm:py-16">
        <div className="container-iron max-w-2xl">
          <div className="mb-8 flex justify-center">
            <BrandLogo />
          </div>

          <div className="glass-card rounded-3xl border-emerald-400/40 p-7 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/15 text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-obsidian">
              <Sparkles className="h-3 w-3" />
              Free Trial Activated
            </span>
            <h1 className="mt-3 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Your 7 Days Start Now.
            </h1>
            <p className="mt-3 text-sm text-zinc-400">
              No payment required. No automatic billing after 7 days. Show your
              unique Membership ID at the front desk to walk right in.
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-[#0A0B0F] p-5 text-left text-sm sm:p-6">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
                <span className="text-zinc-400">Membership ID</span>
                <span className="font-mono font-bold text-emerald-400">
                  {activated.membership_code}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Plan</span>
                <span className="font-semibold text-white">{activated.plan_name}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Price</span>
                <span className="font-semibold text-emerald-400">₹0 (Free)</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Start Date</span>
                <span className="text-zinc-200">{formatDate(activated.starts_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Expiry Date</span>
                <span className="text-zinc-200">{formatDate(activated.expires_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-zinc-400">Days Remaining</span>
                <span className="font-semibold text-emerald-400">
                  {getDaysRemaining(activated.expires_at)} days
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/dashboard" className="btn-primary w-full sm:w-auto">
                Open Member Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/#schedule" className="btn-secondary w-full sm:w-auto">
                Browse Classes
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-obsidian py-10 sm:py-16">
      <div className="container-iron max-w-5xl">
        <div className="flex items-center justify-between gap-2">
          <BrandLogo className="shrink-0" />
          <Link href="/#membership" className="btn-ghost whitespace-nowrap px-3 text-xs sm:px-5 sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Plans</span>
          </Link>
        </div>

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-12">
          {/* Trial Summary Column */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-emerald-400/45 bg-gradient-to-b from-[#0A1F18]/90 via-[#0E1315]/95 to-[#0B0C10] p-6 sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-obsidian">
                <Sparkles className="h-3 w-3" />
                Free Trial
              </span>
              <h1 className="mt-4 font-display text-4xl font-extrabold uppercase leading-[0.95] text-white">
                {plan.name}
              </h1>
              <p className="mt-2 text-sm text-zinc-300">{plan.tagline}</p>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display text-6xl font-extrabold text-emerald-400">
                  ₹0
                </span>
                <span className="text-sm font-semibold text-zinc-300">
                  / {plan.duration_days} Days · No Payment
                </span>
              </div>

              <div className="my-6 h-px bg-white/10" />

              <ul className="space-y-3">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3 text-sm text-zinc-200">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-white/10 bg-black/30 p-3.5 text-xs text-zinc-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  One free trial per verified account. Never auto-converted or
                  charged when the 7 days end.
                </span>
              </div>
            </div>
          </div>

          {/* Action Column */}
          <div className="lg:col-span-7">
            <div className="glass-card rounded-3xl p-6 sm:p-9">
              {!configured && (
                <div className="mb-6 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
                  Configure Supabase in <code>.env.local</code> to activate free
                  trials.
                </div>
              )}

              {!user ? (
                <div className="space-y-6">
                  <div>
                    <p className="label-eyebrow text-emerald-400">
                      Step 1 · Sign In or Register
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
                      Claim Your 7-Day Pass
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400">
                      Sign in with Google or create your free account to unlock
                      your one-time 7-day trial — zero credit card required.
                    </p>
                  </div>

                  <GoogleAuthButton
                    nextPath="/free-trial"
                    disabled={!configured}
                    label="Continue with Google"
                  />

                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-white/10" />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                      Or use email
                    </span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                      href="/register?next=/free-trial"
                      className="btn-primary w-full sm:flex-1"
                    >
                      Create Free Account
                    </Link>
                    <Link
                      href="/login?next=/free-trial"
                      className="btn-secondary w-full sm:flex-1"
                    >
                      Log In
                    </Link>
                  </div>
                </div>
              ) : existingTrial ? (
                <div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-7 w-7 shrink-0 text-lime-iron" />
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                        One Trial Per Account
                      </p>
                      <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                        {existingTrial.status === "active" &&
                        new Date(existingTrial.expires_at) > new Date()
                          ? "Your Free Trial Is Active"
                          : existingTrial.status === "cancelled"
                            ? "Free Trial Revoked"
                            : "Your Free Trial Has Ended"}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-[#0A0B0F] p-5 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Membership ID
                      </p>
                      <p className="mt-1 font-mono font-bold text-emerald-400">
                        {existingTrial.membership_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Status
                      </p>
                      <p
                        className={cn(
                          "mt-1 font-bold uppercase",
                          existingTrial.status === "active" &&
                            new Date(existingTrial.expires_at) > new Date()
                            ? "text-emerald-400"
                            : "text-amber-300"
                        )}
                      >
                        {existingTrial.status === "cancelled"
                          ? "Revoked"
                          : new Date(existingTrial.expires_at) <= new Date()
                            ? "Expired"
                            : "Active"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Start Date
                      </p>
                      <p className="mt-1 text-zinc-200">
                        {formatDate(existingTrial.starts_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Expiry Date
                      </p>
                      <p className="mt-1 text-zinc-200">
                        {formatDate(existingTrial.expires_at)}
                      </p>
                    </div>
                  </div>

                  <Link href="/dashboard" className="btn-primary mt-6 w-full sm:w-auto">
                    Go To Member Dashboard
                  </Link>

                  {renderPaidUpgradeStrip()}
                </div>
              ) : hasActivePaidMembership ? (
                <div>
                  <h2 className="font-display text-3xl font-extrabold uppercase text-white">
                    You Already Have An Active Plan
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400">
                    Active paid members already enjoy full access to Iron Rep
                    Fitness and are not eligible for a new-member free trial.
                  </p>
                  <Link href="/dashboard" className="btn-primary mt-6">
                    Open Member Dashboard
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleClaim} className="space-y-5">
                  <div>
                    <p className="label-eyebrow text-emerald-400">
                      Step 2 · Confirm Details
                    </p>
                    <h2 className="mt-2 font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
                      Activate Free 7-Day Trial
                    </h2>
                    <p className="mt-2 text-sm text-zinc-400">
                      Confirm your contact details below to generate your unique
                      7-day Membership ID immediately. Zero payment required.
                    </p>
                  </div>

                  {!user.emailVerified && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>
                        Please verify your email address ({user.email}) via the
                        link sent to your inbox before activating your free trial.
                      </span>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="trial-name"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Full Name *
                    </label>
                    <input
                      id="trial-name"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="input-dark"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trial-email"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Verified Email
                    </label>
                    <input
                      id="trial-email"
                      type="email"
                      value={user.email}
                      disabled
                      className="input-dark cursor-not-allowed opacity-75"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trial-phone"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="trial-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-dark"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !configured || !user.emailVerified}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-obsidian transition-all hover:bg-emerald-300 hover:shadow-[0_0_28px_rgba(52,211,153,0.4)] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Activating Free Trial...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Start 7-Day Free Trial (₹0)
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
