import { isSupabaseConfigured } from "@/lib/utils";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Set New Password",
};

export default function ResetPasswordPage() {
  const configured = isSupabaseConfigured();
  return (
    <AuthShell
      title="New Password."
      subtitle="Choose a strong new password for your Iron Rep account."
      configured={configured}
    >
      <ResetPasswordForm configured={configured} />
    </AuthShell>
  );
}
