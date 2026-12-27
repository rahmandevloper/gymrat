import { isSupabaseConfigured, safeRedirectPath } from "@/lib/utils";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Create Account",
};

export default function RegisterPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const configured = isSupabaseConfigured();
  const nextPath = safeRedirectPath(searchParams.next, "/dashboard");

  return (
    <AuthShell
      title="Join Iron Rep."
      subtitle="Create your secure member account to unlock plans and class booking."
      configured={configured}
    >
      <RegisterForm nextPath={nextPath} configured={configured} />
    </AuthShell>
  );
}
