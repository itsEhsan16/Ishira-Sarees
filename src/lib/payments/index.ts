import "server-only";
import type { Order } from "@/lib/data/types";
import { db } from "@/lib/data";

export type PaymentMode = "test" | "stripe";
export type PaymentStart = { provider: "test" } | { provider: "stripe"; clientSecret: string; publishableKey: string };

/** Stripe is used once both keys are set; until then checkout uses the test payment step. */
export const paymentMode = (): PaymentMode =>
  process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? "stripe" : "test";

/** Starts payment for a pending order. */
export async function startPayment(order: Order): Promise<PaymentStart> {
  if (order.paymentProvider !== "stripe") return { provider: "test" };
  const { stripe } = await import("./stripe");
  const intent = await stripe().paymentIntents.create(
    {
      amount: Math.round(order.quote.total * 100), // AED in fils
      currency: "aed",
      automatic_payment_methods: { enabled: true },
      receipt_email: order.email,
      description: `Ishira order ${order.number}`,
      metadata: { order_id: order.id, order_number: order.number },
    },
    { idempotencyKey: `order-${order.id}` },
  );
  await db.orders.update(order.id, { paymentRef: intent.id, paymentStatus: "processing" });
  return { provider: "stripe", clientSecret: intent.client_secret!, publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY! };
}
