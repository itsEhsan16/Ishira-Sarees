// Price rules shared by the bag (for display) and the server (for the real
// charge). The server always re-runs these with its own product prices, so the
// browser never decides what an order costs.

import type { DeliveryMethod, DiscountType, PublicSettings, Quote, Wrap } from "@/lib/data/types";

/** A code the server has checked and accepted. */
export type AppliedCode =
  | { kind: "coupon"; code: string; type: DiscountType; value: number }
  | { kind: "gift-card"; code: string; balance: number };

export type QuoteLine = { kind: "saree" | "gift-card"; price: number };

export const VAT_RATE = 5;

export function computeQuote(
  lines: QuoteLine[],
  opts: { delivery: DeliveryMethod; wrap: Wrap | null },
  settings: Pick<PublicSettings, "standardDeliveryAed" | "sameDayAed" | "giftBoxAed" | "freeDeliveryOverAed">,
  code: AppliedCode | null,
  vatRate = VAT_RATE,
): Quote {
  const subtotal = lines.reduce((s, l) => s + l.price, 0);
  const sarees = lines.filter((l) => l.kind === "saree").reduce((s, l) => s + l.price, 0);
  // Gift cards go by email, so an order of only gift cards has no delivery or wrapping.
  const ships = sarees > 0;
  const wrap = ships && opts.wrap === "box" ? settings.giftBoxAed : 0;
  const freeStandard = settings.freeDeliveryOverAed > 0 && sarees >= settings.freeDeliveryOverAed;
  const delivery = !ships ? 0 : opts.delivery === "same-day" ? settings.sameDayAed : freeStandard ? 0 : settings.standardDeliveryAed;

  // Discount codes only apply to sarees, never to gift cards.
  let discount = 0;
  if (code?.kind === "coupon") {
    discount = code.type === "percent" ? Math.round((sarees * code.value) / 100) : Math.min(code.value, sarees);
  }
  const beforeCard = subtotal + wrap + delivery - discount;
  const giftCard = code?.kind === "gift-card" ? Math.min(code.balance, beforeCard) : 0;
  const total = beforeCard - giftCard;
  const vat = Math.round(((total * vatRate) / (100 + vatRate)) * 100) / 100;
  return { subtotal, wrap, delivery, discount, giftCard, total, vat };
}

/** Why a coupon can't be used right now, or null if it can. */
export function couponProblem(
  c: { active: boolean; startsAt: string | null; expiresAt: string | null; minOrderAed: number; usageLimit: number | null; usedCount: number },
  sareeSubtotal: number,
  now = new Date().toISOString(),
): string | null {
  if (!c.active) return "This code isn't active.";
  if (c.startsAt && now < c.startsAt) return "This code isn't active yet.";
  if (c.expiresAt && now > c.expiresAt) return "This code has expired.";
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return "This code has been used up.";
  if (sareeSubtotal <= 0) return "This code works on sarees, not gift cards.";
  if (sareeSubtotal < c.minOrderAed) return `This code needs AED ${c.minOrderAed.toLocaleString("en-AE")} of sarees in your bag.`;
  return null;
}
