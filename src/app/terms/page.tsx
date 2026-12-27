import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export const metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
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
            Terms &amp; Conditions
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
            Last Updated: December 2026 · Demo Template Terms
          </p>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">1. Membership Activation</h2>
            <p>
              Memberships activate strictly after successful server-side verification of
              your Razorpay payment. Upon confirmation, a unique Membership ID is issued
              and visible inside your Member Dashboard.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">2. Class Reservations</h2>
            <p>
              Seats are allocated on a first-come basis up to studio capacity. Members may
              cancel upcoming reservations from their dashboard to release the seat for
              other members.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">3. Club Conduct &amp; Safety</h2>
            <p>
              Members agree to follow equipment safety instructions, respect fellow
              athletes, and notify coaches of any prior medical conditions before starting
              intensive exercise programs.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-zinc-300">
            <h2 className="font-semibold text-white">4. Pricing &amp; Plan Updates</h2>
            <p>
              Demo plans and prices displayed in this build can be updated by club
              administrators at any time. Active memberships honor the duration purchased
              at checkout.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
