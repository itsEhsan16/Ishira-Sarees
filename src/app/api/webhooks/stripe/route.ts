import { revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { db } from "@/lib/data";
import { stripe } from "@/lib/payments/stripe";
import { finalizeOrder } from "@/lib/orders";

/**
 * Stripe calls this when a payment succeeds or fails. It is the only place a
 * Stripe order becomes paid. Every event is recorded once, so retries are safe.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new Response("Stripe is not set up", { status: 501 });

  let event: Stripe.Event;
  try {
    const body = await req.text();
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  if (!(await db.stripeEvents.record(event.id, event.type))) return Response.json({ received: true, duplicate: true });

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || new URL(req.url).origin;

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object;
    const orderId = intent.metadata.order_id;
    if (orderId) {
      const r = await finalizeOrder(orderId, intent.id, origin, (tag) => revalidateTag(tag, { expire: 0 }));
      // Sold out between checkout and payment: give the money back.
      if (!r.ok && r.reason === "out-of-stock") await stripe().refunds.create({ payment_intent: intent.id });
    }
  } else if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object;
    const order = intent.metadata.order_id ? await db.orders.get(intent.metadata.order_id) : null;
    if (order && order.status === "pending") {
      await db.orders.update(order.id, { paymentStatus: "failed" }, { from: "pending", to: "pending", note: intent.last_payment_error?.message ?? "Payment failed", by: "stripe" });
    }
  }
  return Response.json({ received: true });
}
