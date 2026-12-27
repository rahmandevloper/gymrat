"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/validators";
import { useToast } from "@/components/ui/ToastProvider";

export function ResetPasswordForm({ configured }: { configured: boolean }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();
  const { notify } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!configured) {
      setErrorMsg("Configure Supabase in .env.local first.");
      return;
    }

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Invalid password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      notify("Password updated successfully!", "success");
      router.push("/dashboard");
    } catch {
      setErrorMsg("Unable to update password right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {errorMsg}
        </div>
      )}

      <div>
        <label
          htmlFor="rp-pass"
          className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
        >
          New Password
        </label>
        <input
          id="rp-pass"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min 8 chars, 1 uppercase, 1 number"
          className="input-dark"
        />
      </div>

      <div>
        <label
          htmlFor="rp-confirm"
          className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
        >
          Confirm Password
        </label>
        <input
          id="rp-confirm"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter new password"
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
            Updating...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Update Password
          </>
        )}
      </button>
    </form>
  );
}
