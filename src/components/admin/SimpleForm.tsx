"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import type { FormState } from "@/app/actions/account";
import FormError from "@/components/account/FormError";
import { darkBtn } from "./ui";

export const adminInput = "w-full rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink";
export const adminLabel = "flex flex-col gap-1 text-[12px] text-muted";

/** A form bound to one admin server action: shows errors, "Saved", then refreshes. */
export default function SimpleForm({
  action: serverAction,
  children,
  submit = "Save",
  className = "",
  resetOnSave = false,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  children: ReactNode;
  submit?: string;
  className?: string;
  resetOnSave?: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(serverAction, null);
  const router = useRouter();
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!state?.ok) return;
    router.refresh();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the fields after adding
    if (resetOnSave) setRound((r) => r + 1);
  }, [state, router, resetOnSave]);
  return (
    <form action={action} className={`flex flex-col gap-4 ${className}`} key={round}>
      <FormError state={state} />
      {children}
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={darkBtn}>
          {pending ? "Saving…" : submit}
        </button>
        {state?.ok && !resetOnSave && (
          <span role="status" className="text-[13px] text-primary">
            {state.message ?? "Saved."}
          </span>
        )}
      </div>
    </form>
  );
}
