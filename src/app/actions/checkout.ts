"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/data";
import { getUser } from "@/lib/auth";
import { bagItems, email, emirate, fieldErrors, uaePhone } from "@/lib/schemas";
import { priceBag } from "@/lib/pricing";
import { paymentMode, startPayment, type PaymentStart } from "@/lib/payments";
import { finalizeOrder } from "@/lib/orders";
import { siteOrigin } from "@/lib/site";
import { sendEmail } from "@/lib/email";
import { newsletterWelcome } from "@/lib/email/templates";
import { GIFT_MESSAGE_MAX } from "@/content/bag";

const name = z.string().trim().min(1, "Required.").max(60);

const checkoutInput = z
  .object({
    items: bagItems.min(1, "Your bag is empty."),
    code: z.string().trim().max(40).nullable(),
    email,
    phone: uaePhone,
    firstName: name,
    lastName: name,
    ships: z.boolean(),
    address: z.object({
      building: z.string().trim().max(120),
      apartment: z.string().trim().max(120),
      area: z.string().trim().max(120),
      emirate: z.union([emirate, z.literal("")]),
    }),
    delivery: z.enum(["standard", "same-day"]),
    gift: z
      .object({
        wrap: z.enum(["tissue", "box"]),
        name: z.string().trim().min(1, "Add the name for the card.").max(80),
        date: z.string().max(10),
        message: z.string().trim().max(GIFT_MESSAGE_MAX),
        hidePrices: z.boolean(),
        otherAddress: z.string().trim().max(240),
      })
      .nullable(),
    paymentMethod: z.enum(["card", "apple-pay"]),
    newsletter: z.boolean(),
    saveAddress: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.ships) return;
    if (!v.address.building) ctx.addIssue({ code: "custom", path: ["building"], message: "Add your building or villa." });
    if (!v.address.area) ctx.addIssue({ code: "custom", path: ["area"], message: "Add your area." });
    if (!v.address.emirate) ctx.addIssue({ code: "custom", path: ["emirate"], message: "Choose an emirate." });
    if (v.delivery === "same-day" && v.address.emirate !== "Dubai")
      ctx.addIssue({ code: "custom", path: ["delivery"], message: "Same-day delivery is only for Dubai." });
  });

export type CheckoutInput = z.input<typeof checkoutInput>;

export type PlaceOrderResult =
  | { ok: true; orderId: string; accessKey: string; number: string; total: number; payment: PaymentStart | { provider: "none" } }
  | { ok: false; error: string; fields?: Record<string, string> };

/**
 * Checks the bag and details, prices everything on the server, saves a
 * pending order and starts payment. The order only becomes paid in
 * finalizeOrder (test payment below, or the Stripe webhook).
 */
export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  const parsed = checkoutInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const v = parsed.data;

  const priced = await priceBag(v.items, { delivery: v.delivery, wrap: v.gift?.wrap ?? null }, v.code);
  if (priced.unavailable.length) {
    return { ok: false, error: `${priced.unavailable.join(", ")} ${priced.unavailable.length === 1 ? "has" : "have"} just sold out. Remove it from your bag to continue.` };
  }
  if (priced.codeError) return { ok: false, error: priced.codeError, fields: { code: priced.codeError } };
  if (!priced.lines.length) return { ok: false, error: "Your bag is empty." };

  const ships = priced.lines.some((l) => l.kind === "saree");
  const user = await getUser();
  const order = await db.orders.create({
    customerId: user?.id ?? null,
    email: v.email,
    phone: v.phone,
    firstName: v.firstName,
    lastName: v.lastName,
    address: ships ? { ...v.address } : { building: "", apartment: "", area: "", emirate: "" },
    delivery: ships ? v.delivery : "standard",
    gift: ships ? v.gift : null,
    lines: priced.lines,
    couponCode: priced.applied?.kind === "coupon" ? priced.applied.code : null,
    giftCardCode: priced.applied?.kind === "gift-card" ? priced.applied.code : null,
    quote: priced.quote,
    paymentMethod: v.paymentMethod,
    paymentProvider: paymentMode(),
    notes: "",
  });

  // Side jobs: newsletter and address book (never block the order).
  if (v.newsletter && (await db.subscribers.add(v.email, "checkout"))) {
    const m = newsletterWelcome(await siteOrigin());
    await sendEmail({ to: v.email, ...m, kind: "newsletter-welcome" });
  }
  if (user && ships && v.saveAddress) {
    const existing = await db.addresses.list(user.id);
    const same = existing.find((a) => a.building === v.address.building && a.area === v.address.area && a.emirate === v.address.emirate);
    if (!same) {
      await db.addresses.save({
        customerId: user.id,
        label: "Home",
        firstName: v.firstName,
        lastName: v.lastName,
        phone: v.phone,
        building: v.address.building,
        apartment: v.address.apartment,
        area: v.address.area,
        emirate: v.address.emirate,
        isDefault: existing.length === 0,
      });
    }
  }

  // A gift card can cover the whole order: nothing to pay.
  if (order.quote.total <= 0) {
    const r = await finalizeOrder(order.id, "gift-card", await siteOrigin(), updateTag);
    if (!r.ok) return { ok: false, error: "A saree in your bag has just sold out. Your order wasn't placed." };
    return { ok: true, orderId: order.id, accessKey: order.accessKey, number: order.number, total: 0, payment: { provider: "none" } };
  }

  try {
    const payment = await startPayment(order);
    return { ok: true, orderId: order.id, accessKey: order.accessKey, number: order.number, total: order.quote.total, payment };
  } catch (e) {
    console.error("[checkout] payment start failed", e);
    await db.orders.update(order.id, { status: "cancelled", paymentStatus: "failed" }, { from: "pending", to: "cancelled", note: "Payment could not start", by: "system" });
    return { ok: false, error: "We couldn't start the payment. Please try again in a moment." };
  }
}

export type CheckoutPrefill = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: { building: string; apartment: string; area: string; emirate: string } | null;
} | null;

/** The signed-in customer's details and default address, to fill in the form. */
export async function checkoutPrefill(): Promise<CheckoutPrefill> {
  const user = await getUser();
  if (!user) return null;
  const list = await db.addresses.list(user.id);
  const a = list.find((x) => x.isDefault) ?? list[0];
  return {
    email: user.email,
    phone: a?.phone || user.phone,
    firstName: a?.firstName || user.firstName,
    lastName: a?.lastName || user.lastName,
    address: a ? { building: a.building, apartment: a.apartment, area: a.area, emirate: a.emirate } : null,
  };
}

export type PaymentResult = { ok: true } | { ok: false; error: string };

/**
 * The test payment step (used until Stripe keys are added). "Pay" finishes the
 * order exactly as a real payment would; "Decline" records a failed attempt.
 */
export async function confirmTestPayment(orderId: string, accessKey: string, outcome: "pay" | "decline"): Promise<PaymentResult> {
  if (paymentMode() !== "test") return { ok: false, error: "Test payments are turned off." };
  const order = await db.orders.get(orderId);
  if (!order || order.accessKey !== accessKey) return { ok: false, error: "We couldn't find that order." };
  if (order.paymentProvider !== "test") return { ok: false, error: "This order uses a different payment method." };

  if (outcome === "decline") {
    await db.orders.update(order.id, { paymentStatus: "failed" }, { from: order.status, to: order.status, note: "Test payment declined", by: "customer" });
    return { ok: false, error: "The payment was declined. Nothing was charged. Try again." };
  }
  const r = await finalizeOrder(order.id, `test_${Date.now().toString(36)}`, await siteOrigin(), updateTag);
  if (r.ok) return { ok: true };
  if (r.reason === "out-of-stock") return { ok: false, error: `${r.soldOut?.join(", ")} sold out before payment. Nothing was charged.` };
  return { ok: false, error: "This order can't be paid any more. Please start again from your bag." };
}
