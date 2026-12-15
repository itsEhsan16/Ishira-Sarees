"use client";

import { useState } from "react";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import { outlineBtn, primaryBtn } from "@/components/ui/form";
import { confirmTestPayment, type PlaceOrderResult } from "@/app/actions/checkout";
import StripePayment from "./StripePayment";

type Placed = Extract<PlaceOrderResult, { ok: true }>;

/**
 * Second checkout step. Until Stripe keys are added this is a test payment:
 * no card is asked for, and "Pay" finishes the order exactly as a real payment
 * would. With Stripe keys it shows Stripe's own card form instead.
 */
export default function PaymentStep({ order, onPaid, onBack }: { order: Placed; onPaid: () => void; onBack: () => void }) {
  const [busy, setBusy] = useState<"pay" | "decline" | null>(null);
  const [error, setError] = useState("");

  const test = async (outcome: "pay" | "decline") => {
    setBusy(outcome);
    setError("");
    const r = await confirmTestPayment(order.orderId, order.accessKey, outcome).catch(() => ({ ok: false as const, error: "Something went wrong. Try again." }));
    setBusy(null);
    if (r.ok) onPaid();
    else setError(r.error);
  };

  return (
    <section className="container-x flex min-h-[70vh] justify-center pb-20 pt-10 lg:pt-16">
      <div className="flex w-full max-w-[520px] flex-col gap-7">
        <ol className="t-label flex items-center gap-3.5 text-ink" aria-label="Checkout steps">
          <li>Bag</li>
          <li aria-hidden className="h-px w-10 bg-ink/25" />
          <li>Details</li>
          <li aria-hidden className="h-px w-10 bg-ink/25" />
          <li aria-current="step">Payment</li>
        </ol>
        <div className="flex flex-col gap-2">
          <h1 className="font-serif text-[32px] leading-[1.15] text-ink">Pay {formatAED(order.total)}</h1>
          <p className="text-[14px] text-muted">Order {order.number}</p>
        </div>

        {order.payment.provider === "stripe" ? (
          <StripePayment clientSecret={order.payment.clientSecret} publishableKey={order.payment.publishableKey} order={order} />
        ) : (
          <div className="flex flex-col gap-5 rounded-2xl border border-dashed border-ink/30 bg-sand/30 p-6">
            <p className="t-label text-gold">Test payment</p>
            <p className="text-[14px] leading-[1.6] text-ink">
              Card payments aren&apos;t switched on yet, so no card is needed and nothing is charged. Choose what should happen.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <button type="button" disabled={!!busy} onClick={() => test("pay")} className={`${primaryBtn} disabled:opacity-60`}>
                <MaskIcon src="/icons/lock.svg" size={14} />
                {busy === "pay" ? "Paying…" : "Pay"}
              </button>
              <button type="button" disabled={!!busy} onClick={() => test("decline")} className={`${outlineBtn} disabled:opacity-60`}>
                {busy === "decline" ? "Declining…" : "Decline"}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-oxblood/40 bg-oxblood/5 px-5 py-4 text-[14px] text-oxblood">
            {error}
          </p>
        )}

        <button type="button" onClick={onBack} className="self-start text-[13px] text-ink underline underline-offset-4 hover:text-primary">
          Back to your details
        </button>
      </div>
    </section>
  );
}
