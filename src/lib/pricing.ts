import "server-only";
import { db } from "@/lib/data";
import type { BagItem, DeliveryMethod, OrderLine, Quote, Wrap } from "@/lib/data/types";
import { blouseLabel, giftCardWhen, isGiftCard } from "@/content/bag";
import { computeQuote, couponProblem, type AppliedCode } from "@/lib/pricing-core";

export type CodeResult = { ok: true; applied: AppliedCode; label: string } | { ok: false; error: string };

/** Checks a discount or gift card code against the store. */
export async function resolveCode(raw: string, sareeSubtotal: number): Promise<CodeResult> {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a code." };
  const coupon = await db.coupons.getByCode(code);
  if (coupon) {
    const problem = couponProblem(coupon, sareeSubtotal);
    if (problem) return { ok: false, error: problem };
    const label = coupon.type === "percent" ? `${coupon.value}% off sarees` : `AED ${coupon.value} off sarees`;
    return { ok: true, applied: { kind: "coupon", code, type: coupon.type, value: coupon.value }, label };
  }
  const card = await db.giftCards.getByCode(code);
  if (card) {
    if (card.balance <= 0) return { ok: false, error: "This gift card has no balance left." };
    return { ok: true, applied: { kind: "gift-card", code, balance: card.balance }, label: `Gift card, AED ${card.balance} left` };
  }
  return { ok: false, error: "That code isn't valid." };
}

export type PricedBag = {
  lines: OrderLine[];
  quote: Quote;
  applied: AppliedCode | null;
  /** sarees that are gone or sold out; checkout is blocked while there are any */
  unavailable: string[];
  codeError: string | null;
};

/** Rebuilds the bag from the store's own prices. The browser never sends a price. */
export async function priceBag(
  items: BagItem[],
  opts: { delivery: DeliveryMethod; wrap: Wrap | null },
  code: string | null,
): Promise<PricedBag> {
  const [products, settings] = await Promise.all([db.products.list(), db.settings.get()]);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const lines: OrderLine[] = [];
  const unavailable: string[] = [];
  const seen = new Set<string>();

  for (const item of items) {
    if (isGiftCard(item)) {
      lines.push({
        kind: "gift-card",
        slug: item.id,
        name: "Ishira gift card",
        note: `For ${item.to} · ${giftCardWhen(item)}`,
        image: null,
        price: item.amount,
        gift: item,
      });
      continue;
    }
    if (seen.has(item.slug)) continue;
    seen.add(item.slug);
    const p = bySlug.get(item.slug);
    if (!p || p.status !== "active" || p.stock < 1) {
      unavailable.push(p?.name ?? item.slug);
      continue;
    }
    lines.push({
      kind: "saree",
      slug: p.slug,
      name: p.name,
      note: `${p.detail.split(" · ")[0]} · ${blouseLabel(item.tailored)}`,
      image: p.image,
      price: p.priceAed + (item.tailored ? settings.tailoringAed : 0),
      tailored: item.tailored,
    });
  }

  const sareeSubtotal = lines.filter((l) => l.kind === "saree").reduce((s, l) => s + l.price, 0);
  let applied: AppliedCode | null = null;
  let codeError: string | null = null;
  if (code) {
    const r = await resolveCode(code, sareeSubtotal);
    if (r.ok) applied = r.applied;
    else codeError = r.error;
  }
  const quote = computeQuote(lines, opts, settings, applied, settings.vatRate);
  return { lines, quote, applied, unavailable, codeError };
}
