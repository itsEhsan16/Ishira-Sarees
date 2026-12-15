"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { Field, Pair, primaryBtn, SentNotice } from "@/components/ui/form";
import { requestPasswordReset, resetPassword, type FormState } from "@/app/actions/account";
import { useBag } from "@/components/bag/BagProvider";
import FormError from "./FormError";

const card = "rounded-2xl bg-sand/35 p-6 sm:p-10";

export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);
  if (state?.ok) return <SentNotice title="Check your email" body={state.message} />;
  return (
    <div className={card}>
      <h1 className="font-serif text-[clamp(30px,2.6vw,36px)] leading-[1.2] text-ink">Reset your password</h1>
      <p className="mt-2 text-[13px] leading-[1.4] text-muted">Enter your email and we&apos;ll send you a link to choose a new password.</p>
      <form action={action} className="mt-8 flex flex-col gap-4">
        <FormError state={state} />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <button type="submit" disabled={pending} className={`${primaryBtn} mt-2 w-full disabled:opacity-60`}>
          {pending ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="mt-6 text-center text-[13px] text-muted">
        <Link href="/account/login" className="text-ink underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, null);
  const router = useRouter();
  const { resync } = useBag();
  useEffect(() => {
    if (!state?.ok) return;
    resync()
      .catch(() => undefined)
      .finally(() => {
        router.replace(state.next ?? "/account");
        router.refresh();
      });
  }, [state, resync, router]);

  if (!token) {
    return (
      <SentNotice title="This link isn't complete" body="Open the link from your email again, or ask for a new one.">
        <Link href="/account/forgot-password" className={`${primaryBtn} mt-2`}>
          Send a new link
        </Link>
      </SentNotice>
    );
  }
  return (
    <div className={card}>
      <h1 className="font-serif text-[clamp(30px,2.6vw,36px)] leading-[1.2] text-ink">Choose a new password</h1>
      <form action={action} className="mt-8 flex flex-col gap-4">
        <FormError state={state} />
        {state?.error?.includes("expired") && (
          <Link href="/account/forgot-password" className="text-[13px] text-ink underline underline-offset-4">
            Send a new link
          </Link>
        )}
        <input type="hidden" name="token" value={token} />
        <Pair>
          <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" required />
          <Field label="Repeat password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
        </Pair>
        <button type="submit" disabled={pending || !!state?.ok} className={`${primaryBtn} mt-2 w-full disabled:opacity-60`}>
          {pending || state?.ok ? "Saving…" : "Save password"}
        </button>
      </form>
    </div>
  );
}
