import { isSupabaseConfigured } from "@/lib/utils";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();
  return (
    <AuthShell
      title="Reset Password."
      subtitle="We will email you a secure password recovery link."
      configured={configured}
    >
      <ForgotPasswordForm configured={configured} />
    </AuthShell>
  );
}
