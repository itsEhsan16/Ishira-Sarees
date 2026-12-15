"use client";

import { useActionState, useState } from "react";
import { Check, Field, Pair, primaryBtnSm } from "@/components/ui/form";
import { changePassword, updateProfile, type FormState } from "@/app/actions/account";
import type { Customer } from "@/lib/data/types";
import FormError from "./FormError";

const Saved = ({ state }: { state: FormState }) =>
  state?.ok && state.message ? (
    <p role="status" className="text-[13px] text-primary">
      {state.message}
    </p>
  ) : null;

export function ProfileForm({ user }: { user: Pick<Customer, "firstName" | "lastName" | "phone" | "email" | "newsletter"> }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, null);
  const [news, setNews] = useState(user.newsletter);
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormError state={state} />
      <Pair>
        <Field label="First name" name="firstName" defaultValue={user.firstName} autoComplete="given-name" required />
        <Field label="Last name" name="lastName" defaultValue={user.lastName} autoComplete="family-name" required />
      </Pair>
      <Pair>
        <Field label="Email" value={user.email} readOnly disabled hint="Contact us to change your email" />
        <Field label="Mobile (optional)" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" placeholder="+971 50 000 0000" />
      </Pair>
      <input type="hidden" name="newsletter" value={news ? "on" : ""} />
      <Check checked={news} onChange={setNews}>
        Email me about new arrivals
      </Check>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={`${primaryBtnSm} px-8 disabled:opacity-60`}>
          {pending ? "Saving…" : "Save"}
        </button>
        <Saved state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, null);
  return (
    <form action={action} className="flex flex-col gap-4" key={state?.ok ? "done" : "form"}>
      <FormError state={state} />
      <Field label="Current password" name="current" type="password" autoComplete="current-password" required />
      <Pair>
        <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" required />
        <Field label="Repeat new password" name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </Pair>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className={`${primaryBtnSm} px-8 disabled:opacity-60`}>
          {pending ? "Saving…" : "Change password"}
        </button>
        <Saved state={state} />
      </div>
    </form>
  );
}
