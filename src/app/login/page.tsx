import { isSupabaseConfigured, safeRedirectPath } from "@/lib/utils";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Login",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const configured = isSupabaseConfigured();
  const nextPath = safeRedirectPath(searchParams.next, "/dashboard");

  return (
    <AuthShell
      title="Welcome Back."
      subtitle="Sign in to manage your membership, classes, and workouts."
      configured={configured}
    >
      <LoginForm
        nextPath={nextPath}
        configured={configured}
        initialError={searchParams.error}
      />
    </AuthShell>
  );
}
