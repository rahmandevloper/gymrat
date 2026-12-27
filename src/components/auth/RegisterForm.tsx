"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { registerSchema } from "@/lib/validators";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { useToast } from "@/components/ui/ToastProvider";

interface RegisterFormProps {
  nextPath: string;
  configured: boolean;
}

export function RegisterForm({ nextPath, configured }: RegisterFormProps) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const { notify } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!configured) {
      setErrorMsg("Configure Supabase in .env.local to register.");
      return;
    }

    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please check all fields.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const emailRedirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo,
          data: {
            full_name: parsed.data.fullName,
            phone: parsed.data.phone,
          },
        },
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      if (data.session) {
        notify("Account created! Welcome to Iron Rep Fitness.", "success");
        window.location.href = nextPath;
        return;
      }

      setVerificationSent(true);
      notify("Verification link sent to your email!", "success");
    } catch {
      setErrorMsg("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="glass-card rounded-3xl p-7 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-lime-iron" />
        <h2 className="mt-4 font-display text-2xl font-bold uppercase text-white">
          Verify Your Email
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          We sent a verification link to{" "}
          <span className="font-semibold text-white">{form.email}</span>. Click
          the link in your inbox to activate your account and continue.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full">
          Return To Login
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <GoogleAuthButton
        nextPath={nextPath}
        disabled={!configured}
        label="Sign up with Google"
      />

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Or create with email
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="reg-name"
            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Alex Sharma"
            className="input-dark"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-dark"
            />
          </div>
          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
            >
              Phone Number
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-dark"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-pass"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
            >
              Password
            </label>
            <input
              id="reg-pass"
              type="password"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 8 chars, 1 A-Z, 1 0-9"
              className="input-dark"
            />
          </div>
          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
            >
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm({ ...form, confirmPassword: e.target.value })
              }
              placeholder="Re-enter password"
              className="input-dark"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !configured}
          className="btn-primary w-full"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Create Account
            </>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link
          href={`/login${nextPath !== "/dashboard" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-lime-iron hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
