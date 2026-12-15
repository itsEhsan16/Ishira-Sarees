"use client";

import { useActionState, useState } from "react";
import { contact } from "@/content/pages";
import { sendContact } from "@/app/actions/forms";
import type { FormState } from "@/app/actions/account";
import FormError from "@/components/account/FormError";
import { Field, Pair, primaryBtn, SelectField, SentNotice, TextArea } from "@/components/ui/form";

const MESSAGE_MAX = 1000;

/** Saved for the team (Admin → Messages) and emailed to the store. */
export default function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendContact, null);
  const [message, setMessage] = useState("");

  if (state?.ok) {
    return <SentNotice title="Thanks, we got your message" body="We'll reply by email within a day. For anything urgent, WhatsApp us." />;
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormError state={state} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <Pair>
        <Field label="Name" name="name" autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
      </Pair>
      <Pair>
        <Field label="Mobile (optional)" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 000 0000" />
        <SelectField label="About" name="topic" options={contact.topics} defaultValue={contact.topics[0]} />
      </Pair>
      <Field label="Order number (optional)" name="order" placeholder="ISH-00000" autoComplete="off" />
      <TextArea label="Message" name="message" value={message} maxLength={MESSAGE_MAX} rows={6} onChange={(e) => setMessage(e.target.value)} required />
      <button type="submit" disabled={pending} className={`${primaryBtn} mt-2 self-start disabled:opacity-60`}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
