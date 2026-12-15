"use client";

import { useActionState, useState } from "react";
import { studio } from "@/content/pages";
import { requestVisit } from "@/app/actions/forms";
import type { FormState } from "@/app/actions/account";
import FormError from "@/components/account/FormError";
import { Field, FormBlock, Pair, primaryBtn, RadioCard, SelectField, SentNotice } from "@/components/ui/form";

// Set on focus, not during render, so the page can still be prerendered.
const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
const GUESTS = ["Just me", "2 people", "3 people", "4 people"];

/** Visit request: saved for the team (Admin → Bookings) and emailed to the store. */
export default function StudioBookingForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestVisit, null);
  const [slot, setSlot] = useState(studio.slots[0]);

  if (state?.ok) {
    return (
      <SentNotice
        title="Request sent"
        body="We'll confirm your visit on WhatsApp within a day. If the time doesn't work, we'll suggest another."
      />
    );
  }

  return (
    <form action={action} className="flex flex-col gap-10">
      <FormError state={state} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <FormBlock title="Your details">
        <Pair>
          <Field label="Name" name="name" autoComplete="name" required />
          <Field label="Mobile" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 000 0000" required />
        </Pair>
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
      </FormBlock>

      <FormBlock title="Your visit">
        <Pair>
          <Field label="Date" name="date" type="date" onFocus={(e) => (e.currentTarget.min = tomorrow())} required />
          <SelectField label="Guests" name="guests" options={GUESTS} defaultValue={GUESTS[0]} />
        </Pair>
        <fieldset className="flex flex-col gap-2.5 pt-1">
          <legend className="mb-2.5 text-[12px] leading-[1.2] tracking-[0.01em] text-muted">Time</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {studio.slots.map((s) => (
              <RadioCard key={s} name="slot" checked={slot === s} onChange={() => setSlot(s)} title={s} />
            ))}
          </div>
        </fieldset>
        <SelectField label="What's the occasion?" name="occasion" options={studio.occasions} defaultValue={studio.occasions[0]} />
      </FormBlock>

      <div className="flex flex-col gap-3">
        <button type="submit" disabled={pending} className={`${primaryBtn} self-start disabled:opacity-60`}>
          {pending ? "Sending…" : "Request a visit"}
        </button>
        <p className="text-[12px] leading-[1.4] tracking-[0.01em] text-muted">Visits are free and last about an hour.</p>
      </div>
    </form>
  );
}
