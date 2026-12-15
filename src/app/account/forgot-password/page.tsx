import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";
import { ForgotForm } from "@/components/account/ResetForms";

export const metadata: Metadata = { title: "Reset your password | Ishira", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthPage>
      <ForgotForm />
    </AuthPage>
  );
}
