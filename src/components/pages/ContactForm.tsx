"use client";

import { useState } from "react";
import { contact } from "@/content/pages";
import { Field, Pair, primaryBtn, SelectField, SentNotice, TextArea } from "@/components/ui/form";

const MESSAGE_MAX = 1000;

/** TODO(client): Phase 4 sends this through the email service. */
export default function ContactForm() {
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  if (sent) {
    return <SentNotice title="Thanks, we got your message" body="We'll reply by email within a day. For anything urgent, WhatsApp us." />;
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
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
      <button type="submit" className={`${primaryBtn} mt-2 self-start`}>
        Send message
      </button>
    </form>
  );
}
