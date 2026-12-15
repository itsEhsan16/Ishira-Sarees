import "server-only";
import { db } from "@/lib/data";
import type { FinalizeResult } from "@/lib/data";
import type { GiftCard, Order } from "@/lib/data/types";
import { sendEmail } from "@/lib/email";
import { giftCardEmail, orderConfirmation } from "@/lib/email/templates";

const today = () => new Date().toISOString().slice(0, 10);

/** Emails a gift card and marks it sent. */
export async function sendGiftCard(card: GiftCard, origin: string) {
  const m = giftCardEmail(card, origin);
  await sendEmail({ to: card.email, ...m, kind: "gift-card" });
  return db.giftCards.update(card.id, { sentAt: new Date().toISOString() });
}

/** Sends gift cards whose send date has come (there's no scheduler, so this runs on admin visits and new orders). */
export async function sendDueGiftCards(origin: string) {
  const due = (await db.giftCards.list()).filter((g) => !g.sentAt && (!g.sendOn || g.sendOn <= today()));
  for (const g of due) await sendGiftCard(g, origin);
  return due.length;
}

/**
 * The one place an order becomes paid, for every payment provider:
 * take stock, count the code, give an invoice number (all in the store),
 * then issue gift cards, email the receipt and empty the saved bag.
 * Safe to call twice: the second call changes nothing.
 */
export async function finalizeOrder(orderId: string, paymentRef: string, origin: string, invalidate: (tag: string) => void): Promise<FinalizeResult> {
  const result = await db.orders.finalizePaid(orderId, paymentRef);
  if (!result.ok) {
    if (result.reason === "out-of-stock" && result.order) {
      await db.orders.update(
        result.order.id,
        { status: "cancelled", paymentStatus: result.order.paymentProvider === "stripe" ? "refunded" : "failed" },
        { from: result.order.status, to: "cancelled", note: `Sold out before payment: ${result.soldOut?.join(", ")}`, by: "system" },
      );
    }
    return result;
  }
  if (result.alreadyPaid) return result;

  invalidate("products");
  const order = result.order;
  await issueGiftCards(order, origin);
  const mail = orderConfirmation(order, origin);
  await sendEmail({ to: order.email, ...mail, kind: "order-confirmation" });
  if (order.customerId) await db.carts.set(order.customerId, []);
  return result;
}

async function issueGiftCards(order: Order, origin: string) {
  for (const line of order.lines) {
    if (line.kind !== "gift-card" || !line.gift) continue;
    const g = line.gift;
    const card = await db.giftCards.create({
      amount: g.amount,
      to: g.to,
      email: g.email,
      from: g.from,
      message: g.message,
      sendOn: g.date,
      orderId: order.id,
    });
    if (!card.sendOn || card.sendOn <= today()) await sendGiftCard(card, origin);
  }
}
