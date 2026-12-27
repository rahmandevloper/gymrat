import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-obsidian py-16">
      <div className="container-iron max-w-3xl">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <Link href="/" className="btn-ghost">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </div>

        <article className="glass-card mt-12 space-y-6 rounded-3xl p-8 sm:p-10">
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Privacy Policy
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            Last Updated: December 2026 · Demo Template Policy
          </p>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">1. Information We Collect</h2>
            <p>
              When you register or purchase a membership at Iron Rep Fitness, we collect
              your full name, email address, phone number, profile details, class bookings,
              and payment reference metadata. Passwords are handled securely by Supabase
              Auth and are never stored in plain text.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">2. Payment Security</h2>
            <p>
              All online payments are processed directly through Razorpay. We never store
              debit/credit card numbers, CVV codes, or UPI PINs on our servers. Only
              verified transaction IDs and payment status receipts are stored for member
              invoices and audit compliance.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">3. Data Access & Security</h2>
            <p>
              Database Row Level Security ensures members can only view and edit their own
              private profile, membership records, and bookings. Authorized administrators
              access aggregated management tools strictly for gym operations.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">4. Essential Cookies</h2>
            <p>
              We use essential HTTP cookies exclusively to maintain your authenticated
              session securely. No intrusive third-party advertising trackers are enabled.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
