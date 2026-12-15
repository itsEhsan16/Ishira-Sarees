import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Sign in | Ishira",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <AuthPage>
      <AuthForm mode="login" />
    </AuthPage>
  );
}
