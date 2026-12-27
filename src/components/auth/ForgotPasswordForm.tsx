"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { forgotPasswordSchema } from "@/lib/validators";

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!configured) {
      setErrorMsg("Configure Supabase in .env.local first.");
      return;
    }

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Enter a valid email.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        }
      );

      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setSent(true);
    } catch {
      setErrorMsg("Unable to send reset link right now.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="glass-card rounded-3xl p-7 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-lime-iron" />
        <h2 className="mt-4 font-display text-2xl font-bold uppercase text-white">
          Check Your Inbox
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          If an account exists for{" "}
          <span className="font-semibold text-white">{email}</span>, a secure
          password reset link has been sent.
        </p>
        <Link href="/login" className="btn-primary mt-6 w-full">
          Back To Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMsg && (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      <div>
        <label
          htmlFor="fp-email"
          className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
        >
          Registered Email
        </label>
        <input
          id="fp-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="input-dark"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !configured}
        className="btn-primary w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Link...
          </>
        ) : (
          <>
            <Mail className="h-4 w-4" />
            Send Reset Link
          </>
        )}
      </button>

      <p className="text-center text-sm text-zinc-400">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-lime-iron hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
