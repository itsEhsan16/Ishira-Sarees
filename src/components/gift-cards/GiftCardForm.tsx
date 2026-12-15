"use client";

import Image from "@/components/ui/SmartImage";
import { useState } from "react";
import { GIFT_MESSAGE_MAX } from "@/content/bag";
import { giftCards } from "@/content/pages";
import { formatAED } from "@/lib/format";
import { Emblem, MaskIcon } from "@/components/ui/primitives";
import { Field, Pair, primaryBtn, RadioCard, TextArea } from "@/components/ui/form";
import { useBag } from "@/components/bag/BagProvider";

// Set on focus, not during render, so the page can still be prerendered.
const today = () => new Date().toISOString().slice(0, 10);

/**
 * Pick an amount, say who it's for, add it to the bag.
 * After payment the server creates the code and emails it on the chosen day.
 */
export default function GiftCardForm() {
  const { addGiftCard } = useBag();
  const [amount, setAmount] = useState(giftCards.amounts[1]);
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,560fr)_minmax(0,600fr)] lg:gap-[clamp(40px,6vw,96px)]">
      {/* Preview */}
      <div className="flex flex-col gap-6 self-start lg:sticky lg:top-24">
        <div className="relative flex aspect-[1.6] flex-col justify-between overflow-hidden rounded-2xl bg-sand p-7 sm:p-9">
          <div className="pointer-events-none absolute -bottom-6 -right-6 size-[160px] opacity-70">
            <Image src="/images/journal/jasmine.png" alt="" fill sizes="160px" className="object-contain" />
          </div>
          <div className="flex items-start justify-between gap-4">
            <div className="w-[88px] sm:w-[110px]">
              <Emblem sizes="110px" />
            </div>
            <p className="t-label text-muted">Gift card</p>
          </div>
          <div className="relative flex flex-col gap-2">
            <p className="font-display text-[clamp(44px,5vw,64px)] leading-none text-ink">{formatAED(amount)}</p>
            <p className="font-serif text-[20px] leading-[1.2] text-ink/80">{to.trim() ? `For ${to.trim()}` : "For someone special"}</p>
          </div>
        </div>
        <ul className="flex flex-col gap-2.5">
          {giftCards.points.map((p) => (
            <li key={p} className="flex items-center gap-2.5 text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
              <MaskIcon src="/icons/check.svg" size={12} className="text-gold" />
              {p}
            </li>
          ))}
        </ul>
      </div>

      {/* Form */}
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const s = (k: string) => String(f.get(k) ?? "").trim();
          addGiftCard({ amount, to: to.trim(), email: s("email"), from: s("from"), message: message.trim(), date: s("date") });
          e.currentTarget.reset();
          setTo("");
          setMessage("");
        }}
      >
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-3 font-serif text-[28px] leading-[1.2] text-ink">Amount</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {giftCards.amounts.map((a) => (
              <RadioCard key={a} name="amount" checked={amount === a} onChange={() => setAmount(a)} title={formatAED(a)} />
            ))}
          </div>
        </fieldset>

        <h2 className="pt-4 font-serif text-[28px] leading-[1.2] text-ink">Who is it for?</h2>
        <Pair>
          <Field label="Their name" name="to" value={to} onChange={(e) => setTo(e.target.value)} autoComplete="off" required />
          <Field label="Their email" name="email" type="email" autoComplete="off" required />
        </Pair>
        <Pair>
          <Field label="From" name="from" autoComplete="name" required />
          <Field label="Send on (optional)" name="date" type="date" onFocus={(e) => (e.currentTarget.min = today())} hint="Leave empty to send it today" />
        </Pair>
        <TextArea label="Your message (optional)" name="message" value={message} maxLength={GIFT_MESSAGE_MAX} onChange={(e) => setMessage(e.target.value)} />

        <button type="submit" className={`${primaryBtn} mt-2 w-full`}>
          Add to bag · {formatAED(amount)}
        </button>
        <p className="text-[12px] leading-[1.4] tracking-[0.01em] text-muted">
          Gift cards can&apos;t be returned or swapped for cash. Discount codes don&apos;t apply to them.
        </p>
      </form>
    </div>
  );
}
