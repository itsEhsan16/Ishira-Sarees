import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";
import AuthForm from "@/components/account/AuthForm";

export const metadata: Metadata = {
  title: "Create an account | Ishira",
  robots: { index: false },
};

export default function RegisterPage() {
  return (
    <AuthPage>
      <AuthForm mode="register" />
    </AuthPage>
  );
}
