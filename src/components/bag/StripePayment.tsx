"use client";

import { useMemo, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { formatAED } from "@/lib/format";
import { primaryBtn } from "@/components/ui/form";
import { MaskIcon } from "@/components/ui/primitives";

type Order = { orderId: string; accessKey: string; total: number };

/** Stripe's card / Apple Pay form. Used only when Stripe keys are set. */
export default function StripePayment({ clientSecret, publishableKey, order }: { clientSecret: string; publishableKey: string; order: Order }) {
  const stripe = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements
      stripe={stripe}
      options={{
        clientSecret,
        appearance: { theme: "flat", variables: { colorPrimary: "#3f263e", borderRadius: "8px", fontFamily: "inherit" } },
      }}
    >
      <PayForm order={order} />
    </Elements>
  );
}

function PayForm({ order }: { order: Order }) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError("");
    // The order is marked paid by the Stripe webhook, not by this redirect.
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/order-confirmed?order=${order.orderId}&key=${order.accessKey}&paying=1` },
    });
    setBusy(false);
    if (error) setError(error.message ?? "The payment didn't go through. Try again.");
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <PaymentElement />
      {error && (
        <p role="alert" className="text-[13px] text-oxblood">
          {error}
        </p>
      )}
      <button type="submit" disabled={!stripe || busy} className={`${primaryBtn} w-full disabled:opacity-60`}>
        <MaskIcon src="/icons/lock.svg" size={14} />
        {busy ? "Paying…" : `Pay ${formatAED(order.total)}`}
      </button>
    </form>
  );
}
