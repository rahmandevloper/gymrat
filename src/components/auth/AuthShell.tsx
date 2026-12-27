import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ArrowLeft, ShieldCheck } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  configured: boolean;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  configured,
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-[100svh] bg-obsidian lg:grid-cols-12">
      {/* Editorial Visual Side */}
      <div className="relative hidden overflow-hidden border-r border-white/[0.08] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <Image
          src="/images/hero-athlete.jpg"
          alt="Iron Rep Fitness training atmosphere"
          fill
          priority
          sizes="45vw"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/60 to-[#070709]/70" />

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 space-y-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-lime-iron">
            Member Portal
          </p>
          <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.95] text-white">
            Discipline.
            <br />
            Precision.
            <br />
            Results.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-300">
            Access your active membership ID, reserve studio classes, download
            invoices, and track every milestone in one secure portal.
          </p>
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 text-lime-iron" />
            <span>Protected by Supabase Auth &amp; Row Level Security</span>
          </div>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex flex-col justify-between p-5 sm:p-10 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div className="shrink-0 lg:hidden">
            <BrandLogo />
          </div>
          <Link href="/" className="btn-ghost ml-auto whitespace-nowrap px-3 text-xs sm:px-5 sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>
              <span className="hidden sm:inline">Back to </span>Home
            </span>
          </Link>
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          {!configured && (
            <div className="mb-6 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <p className="font-bold uppercase tracking-wider text-amber-300">
                Supabase Not Configured Yet
              </p>
              <p className="mt-1">
                Copy <code className="rounded bg-black/40 px-1">.env.example</code> to{" "}
                <code className="rounded bg-black/40 px-1">.env.local</code> and add your
                real Supabase URL &amp; keys to activate email login, Google OAuth, and
                registrations.
              </p>
            </div>
          )}

          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white">
            {title}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>

        <p className="text-center text-xs text-zinc-600 lg:text-left">
          © {new Date().getFullYear()} IRON REP FITNESS · Secure Authentication
        </p>
      </div>
    </div>
  );
}
