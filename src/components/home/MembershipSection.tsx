import Link from "next/link";
import { Check, Crown, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { cn, formatDurationDays, formatINR } from "@/lib/utils";
import type { MembershipPlan } from "@/lib/types";

interface MembershipSectionProps {
  plans: MembershipPlan[];
}

export function MembershipSection({ plans }: MembershipSectionProps) {
  return (
    <section
      id="membership"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#070709] py-16 sm:py-24 lg:py-32"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-radial-lime opacity-80" />

      <div className="container-iron relative z-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="label-eyebrow justify-center">
            <span className="h-px w-8 bg-lime-iron" />
            Membership Plans
            <span className="h-px w-8 bg-lime-iron" />
          </span>
          <h2 className="section-heading mt-4">
            Invest In Your <span className="text-lime-iron">Transformation</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Start risk-free with a 7-day gym trial, or choose a transparent
            monthly plan with secure online checkout via UPI, cards, and net
            banking.
          </p>
        </Reveal>

        <div
          className={cn(
            "mt-12 grid items-stretch gap-6 sm:mt-16",
            plans.length >= 4
              ? "md:grid-cols-2 xl:grid-cols-4"
              : "lg:grid-cols-3"
          )}
        >
          {plans.map((plan, idx) => {
            const isTrial = Boolean(plan.is_trial || plan.price_inr === 0);

            return (
              <Reveal key={plan.id} delay={idx * 0.07} className="flex">
                <div
                  className={cn(
                    "relative flex w-full flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1.5 sm:p-7",
                    isTrial
                      ? "border-emerald-400/50 bg-gradient-to-b from-[#0A1F18]/90 via-[#0E1315]/95 to-[#0C0D12] pt-9 shadow-[0_0_55px_-22px_rgba(52,211,153,0.4)] sm:pt-8"
                      : plan.is_popular
                        ? "border-lime-iron/60 bg-gradient-to-b from-[#141A0C]/90 via-[#0E1015]/95 to-[#0C0D12] pt-9 shadow-[0_0_60px_-20px_rgba(198,255,0,0.3)] sm:pt-8"
                        : "border-white/[0.09] bg-[#0E1015]/85 backdrop-blur-xl hover:border-white/25"
                  )}
                >
                  {isTrial && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-400 px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-obsidian shadow-lg">
                        <Sparkles className="h-3 w-3" />
                        Free Trial
                      </span>
                    </div>
                  )}

                  {!isTrial && plan.is_popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-lime-iron px-4 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-obsidian shadow-lg">
                        <Crown className="h-3 w-3" />
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div>
                    <h3 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
                      {plan.name}
                    </h3>
                    {plan.tagline && (
                      <p className="mt-2 min-h-[2.75rem] text-sm text-zinc-400">
                        {plan.tagline}
                      </p>
                    )}

                    <div className="mt-6 flex items-baseline gap-2">
                      <span
                        className={cn(
                          "font-display text-5xl font-extrabold tracking-tight",
                          isTrial ? "text-emerald-400" : "text-white"
                        )}
                      >
                        {formatINR(plan.price_inr)}
                      </span>
                      <span className="text-sm font-medium text-zinc-400">
                        / {isTrial ? `${plan.duration_days} days` : formatDurationDays(plan.duration_days)}
                      </span>
                    </div>
                    {isTrial && (
                      <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300/90">
                        Completely free · No card needed
                      </p>
                    )}
                  </div>

                  <div className="my-6 h-px bg-white/[0.08]" />

                  <ul className="flex-1 space-y-3">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 text-sm text-zinc-200"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                            isTrial
                              ? "bg-emerald-400/15 text-emerald-400"
                              : "bg-lime-iron/15 text-lime-iron"
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {isTrial ? (
                    <Link
                      href="/free-trial"
                      className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-obsidian transition-all duration-200 hover:bg-emerald-300 hover:shadow-[0_0_28px_rgba(52,211,153,0.4)] active:scale-[0.98] sm:px-7 sm:py-3.5 sm:text-sm"
                    >
                      Start Free Trial
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      href={`/checkout?plan=${encodeURIComponent(plan.slug)}`}
                      className={cn(
                        "mt-8 w-full",
                        plan.is_popular ? "btn-primary" : "btn-secondary"
                      )}
                    >
                      Join Now
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-zinc-500">
          <ShieldCheck className="h-4 w-4 shrink-0 text-lime-iron" />
          <span>
            1 Free 7-Day Trial per verified user · Zero auto-charge · Instant
            Membership ID on activation
          </span>
        </Reveal>
      </div>
    </section>
  );
}
