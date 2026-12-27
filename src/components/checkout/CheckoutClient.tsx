"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Printer,
  ShieldCheck,
  Smartphone,
  AlertTriangle,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate, formatDurationDays, formatINR } from "@/lib/utils";
import type { MembershipPlan } from "@/lib/types";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

interface CheckoutClientProps {
  plans: MembershipPlan[];
  initialPlan: MembershipPlan | null;
  user: {
    fullName: string;
    email: string;
    phone: string;
  };
  razorpayConfigured: boolean;
}

interface ConfirmationData {
  membership_code: string;
  starts_at: string;
  expires_at: string;
  receipt_number: string;
  payment_id: string;
  razorpayPaymentId?: string;
  method?: string | null;
  planName: string;
  amount: number;
}

export function CheckoutClient({
  plans,
  initialPlan,
  user,
  razorpayConfigured,
}: CheckoutClientProps) {
  const [selected, setSelected] = useState<MembershipPlan | null>(initialPlan);
  const [scriptReady, setScriptReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);
  const { notify } = useToast();

  useEffect(() => {
    if (window.Razorpay) {
      setScriptReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () => setScriptReady(false);
    document.body.appendChild(script);
  }, []);

  const handlePay = async () => {
    if (!selected) return;

    if (!razorpayConfigured) {
      notify(
        "Razorpay API keys are not configured yet. Add them in .env.local to process real payments.",
        "error"
      );
      return;
    }

    if (!scriptReady || !window.Razorpay) {
      notify("Razorpay Checkout script is still loading. Please retry.", "error");
      return;
    }

    setProcessing(true);

    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selected.id }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        notify(orderData.error || "Failed to create payment order.", "error");
        setProcessing(false);
        return;
      }

      const options: Record<string, unknown> = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "IRON REP FITNESS",
        description: `${selected.name} (${selected.duration_days} Days)`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        theme: {
          color: "#C6FF00",
        },
        modal: {
          ondismiss: async () => {
            await fetch("/api/razorpay/fail", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: orderData.orderId,
                error_description: "Checkout modal dismissed by user.",
              }),
            });
            setProcessing(false);
            notify("Payment cancelled.", "info");
          },
        },
        handler: async (response: RazorpayResponse) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok) {
              notify(
                verifyData.error ||
                  "Payment verification failed. Contact support with your payment ID.",
                "error"
              );
              setProcessing(false);
              return;
            }

            setConfirmation({
              ...verifyData.confirmation,
              razorpayPaymentId: verifyData.razorpayPaymentId,
              method: verifyData.method,
              planName: selected.name,
              amount: selected.price_inr,
            });
            notify("Payment verified! Membership activated.", "success");
          } catch {
            notify(
              "Network error while verifying payment. Please check your dashboard.",
              "error"
            );
          } finally {
            setProcessing(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", async (failRes) => {
        await fetch("/api/razorpay/fail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            razorpay_order_id: orderData.orderId,
            error_description:
              failRes.error?.description ?? "Payment failed at gateway.",
          }),
        });
        notify(
          failRes.error?.description || "Payment failed. Please try again.",
          "error"
        );
        setProcessing(false);
      });

      rzp.open();
    } catch {
      notify("Unable to initiate checkout. Please try again.", "error");
      setProcessing(false);
    }
  };

  if (confirmation) {
    return (
      <div className="min-h-screen bg-obsidian py-16">
        <div className="container-iron max-w-2xl">
          <div className="mb-8 flex justify-center">
            <BrandLogo />
          </div>

          <div className="glass-card rounded-3xl p-8 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-lime-iron/40 bg-lime-iron/15 text-lime-iron">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.26em] text-lime-iron">
              Payment Verified
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Welcome To The Club.
            </h1>
            <p className="mt-3 text-sm text-zinc-400">
              Your membership is now active. Below is your verified receipt and
              unique membership ID.
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-[#0A0B0F] p-6 text-left text-sm">
              <div className="flex justify-between gap-4 border-b border-white/[0.06] pb-3">
                <span className="text-zinc-400">Membership ID</span>
                <span className="font-mono font-bold text-lime-iron">
                  {confirmation.membership_code}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Plan</span>
                <span className="font-semibold text-white">{confirmation.planName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Amount Paid</span>
                <span className="font-semibold text-white">
                  {formatINR(confirmation.amount)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Valid From</span>
                <span className="text-zinc-200">
                  {formatDate(confirmation.starts_at)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Valid Until</span>
                <span className="text-zinc-200">
                  {formatDate(confirmation.expires_at)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Receipt No.</span>
                <span className="font-mono text-xs text-zinc-300">
                  {confirmation.receipt_number}
                </span>
              </div>
              {confirmation.razorpayPaymentId && (
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Transaction ID</span>
                  <span className="font-mono text-xs text-zinc-300">
                    {confirmation.razorpayPaymentId}
                  </span>
                </div>
              )}
            </div>

            <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard" className="btn-primary">
                Go To Member Dashboard
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-obsidian py-8 sm:py-16">
      <div className="container-iron max-w-5xl">
        <div className="flex items-center justify-between gap-2">
          <BrandLogo className="shrink-0" />
          <Link href="/#membership" className="btn-ghost whitespace-nowrap px-3 text-xs sm:px-5 sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Plans</span>
          </Link>
        </div>

        <div className="mt-8 grid gap-8 sm:mt-10 lg:grid-cols-12">
          {/* Plan Picker */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="label-eyebrow">Step 1 · Confirm Plan</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold uppercase text-white sm:text-4xl">
                Complete Your Membership
              </h1>
              <p className="mt-2 break-words text-sm text-zinc-400">
                Logged in as{" "}
                <span className="font-semibold text-white">{user.fullName}</span> (
                <span className="break-all sm:break-normal">{user.email}</span>)
              </p>
            </div>

            <div className="grid gap-4">
              {plans.map((plan) => {
                const active = selected?.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelected(plan)}
                    className={cn(
                      "rounded-2xl border p-5 text-left transition-all",
                      active
                        ? "border-lime-iron bg-lime-iron/[0.06]"
                        : "border-white/10 bg-[#0E1015] hover:border-white/25"
                    )}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div>
                        <p className="font-display text-2xl font-bold uppercase text-white">
                          {plan.name}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          {plan.duration_days} days validity · {plan.tagline}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <p className="font-display text-3xl font-extrabold text-lime-iron">
                          {formatINR(plan.price_inr)}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          / {formatDurationDays(plan.duration_days)}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="glass-card sticky top-8 rounded-3xl p-7">
              <h2 className="font-display text-2xl font-extrabold uppercase text-white">
                Order Summary
              </h2>

              {selected ? (
                <>
                  <div className="mt-5 space-y-3 border-b border-white/10 pb-5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Selected Plan</span>
                      <span className="font-semibold text-white">
                        {selected.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Duration</span>
                      <span className="text-zinc-200">
                        {selected.duration_days} Days
                      </span>
                    </div>
                    <ul className="space-y-2 pt-2">
                      {selected.features.map((f) => (
                        <li
                          key={f}
                          className="flex items-center gap-2 text-xs text-zinc-300"
                        >
                          <Check className="h-3.5 w-3.5 text-lime-iron" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-zinc-300">
                      Total Payable
                    </span>
                    <span className="font-display text-4xl font-extrabold text-white">
                      {formatINR(selected.price_inr)}
                    </span>
                  </div>

                  {!razorpayConfigured && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>
                        Razorpay test/live keys are not set in{" "}
                        <code className="rounded bg-black/40 px-1">.env.local</code>.
                        Payment is disabled until real gateway keys are connected.
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={processing || !razorpayConfigured}
                    onClick={handlePay}
                    className="btn-primary mt-6 w-full"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying Payment...
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4" />
                        Pay {formatINR(selected.price_inr)} with Razorpay
                      </>
                    )}
                  </button>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Smartphone className="h-3.5 w-3.5 text-lime-iron" />
                      UPI
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CreditCard className="h-3.5 w-3.5 text-lime-iron" />
                      Cards
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-lime-iron" />
                      Net Banking
                    </span>
                  </div>
                </>
              ) : (
                <p className="mt-4 text-sm text-zinc-400">
                  No active plans found. Please seed membership plans in Supabase.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
