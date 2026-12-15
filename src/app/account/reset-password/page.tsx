import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";
import { ResetForm } from "@/components/account/ResetForms";

export const metadata: Metadata = { title: "Choose a new password | Ishira", robots: { index: false } };

export default function ResetPasswordPage(props: PageProps<"/account/reset-password">) {
  return (
    <AuthPage>
      <Reset searchParams={props.searchParams} />
    </AuthPage>
  );
}

async function Reset({ searchParams }: { searchParams: PageProps<"/account/reset-password">["searchParams"] }) {
  const params = await searchParams;
  // local links use ?token=, Supabase links use ?code= or ?token_hash=
  const value = [params.token, params.code, params.token_hash].find((v) => typeof v === "string" && v);
  return <ResetForm token={typeof value === "string" ? value : ""} />;
}
