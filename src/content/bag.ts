// Bag, checkout and order data — Figma 140:2190 (drawer), 140:2419 (bag),
// 135:2188 (checkout), 141:2267 (order confirmed), 141:2477 (empty bag).
// TODO(client): codes, fees and delivery promises are placeholders until the
// payment provider (Stripe) and courier are set up.

import { catalogue, type ShopProduct } from "@/content/shop";
import { BLOUSE_TAILORING_AED } from "@/content/product";

export const GIFT_BOX_AED = 75;
export const SAME_DAY_AED = 50;
export const GIFT_MESSAGE_MAX = 200;

/** Discount codes: code → share off the saree subtotal (never gift cards). */
export const DISCOUNT_CODES: Record<string, number> = { WELCOME10: 0.1 };

export const EMIRATES = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"] as const;

export const trustPoints = ["Silk Mark certified pure silk", "Free, insured delivery across the UAE", "Easy returns within 7 days"];

export const WHATSAPP_DISPLAY = "+971 4 000 0000";

/** One saree in the bag. Every saree is one of a kind, so there is no quantity. */
export type SareeItem = { kind?: "saree"; slug: string; tailored: boolean };

/** A gift card (Figma-free page /gift-cards). Sent by email, so no delivery. */
export type GiftCardItem = {
  kind: "gift-card";
  id: string;
  amount: number;
  to: string;
  email: string;
  from: string;
  message: string;
  /** ISO date to send it; empty = straight away */
  date: string;
};

/** Saved bags from before gift cards have no `kind`, so they read as sarees. */
export type BagItem = SareeItem | GiftCardItem;

export const isGiftCard = (i: BagItem): i is GiftCardItem => i.kind === "gift-card";
export const itemKey = (i: BagItem) => (isGiftCard(i) ? i.id : i.slug);

/** What every bag view shows for a line, whatever it is. */
export type BagLine = {
  kind: "saree" | "gift-card";
  /** saree slug, or the gift card's id */
  slug: string;
  name: string;
  /** null for gift cards — they show the gift icon */
  image: string | null;
  href: string | null;
  /** "Arakku red · Unstitched blouse" / "For Mariam · 12 December" */
  note: string;
  /** "Arakku red · Peacock border" / "Sent to mariam@example.com" */
  detail: string;
  colour: string;
  tailored: boolean;
  price: number;
  product?: ShopProduct;
  gift?: GiftCardItem;
};

export const blouseLabel = (tailored: boolean) => (tailored ? "Tailored blouse" : "Unstitched blouse");

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export const giftCardWhen = (g: GiftCardItem) => (g.date ? `Sent ${shortDate(g.date)}` : "Sent today");

export const toLine = (item: BagItem): BagLine | null => {
  if (isGiftCard(item)) {
    return {
      kind: "gift-card",
      slug: item.id,
      name: "Ishira gift card",
      image: null,
      href: "/gift-cards",
      note: `For ${item.to} · ${giftCardWhen(item)}`,
      detail: `Sent to ${item.email}`,
      colour: "",
      tailored: false,
      price: item.amount,
      gift: item,
    };
  }
  const product = catalogue.find((p) => p.slug === item.slug);
  if (!product) return null;
  const colour = product.detail.split(" · ")[0];
  return {
    kind: "saree",
    slug: item.slug,
    name: product.name,
    image: product.image,
    href: `/products/${product.slug}`,
    note: `${colour} · ${blouseLabel(item.tailored)}`,
    detail: product.detail,
    colour,
    tailored: item.tailored,
    price: product.priceAed + (item.tailored ? BLOUSE_TAILORING_AED : 0),
    product,
  };
};

export const sareeCount = (n: number) => `${n} ${n === 1 ? "saree" : "sarees"}`;

/** "2 sarees", or "3 items" once a gift card is in the bag. */
export const lineCount = (lines: { kind: BagLine["kind"] }[]) =>
  lines.every((l) => l.kind === "saree") ? sareeCount(lines.length) : `${lines.length} ${lines.length === 1 ? "item" : "items"}`;

export type DeliveryMethod = "standard" | "same-day";
export type Wrap = "tissue" | "box";

export type Quote = {
  subtotal: number;
  wrap: number;
  delivery: number;
  discount: number;
  total: number;
};

export function quote(lines: BagLine[], opts: { delivery?: DeliveryMethod; wrap?: Wrap | null; code?: string | null } = {}): Quote {
  const subtotal = lines.reduce((s, l) => s + l.price, 0);
  const wrap = opts.wrap === "box" ? GIFT_BOX_AED : 0;
  const delivery = opts.delivery === "same-day" ? SAME_DAY_AED : 0;
  const rate = opts.code ? DISCOUNT_CODES[opts.code] ?? 0 : 0;
  // Codes never apply to gift cards.
  const sarees = lines.filter((l) => l.kind === "saree").reduce((s, l) => s + l.price, 0);
  const discount = Math.round(sarees * rate);
  return { subtotal, wrap, delivery, discount, total: subtotal + wrap + delivery - discount };
}

/** What the confirmation page needs, saved in sessionStorage at checkout. */
export type Order = {
  number: string;
  placedAt: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: { building: string; apartment: string; area: string; emirate: string };
  delivery: DeliveryMethod;
  gift: null | {
    wrap: Wrap;
    name: string;
    date: string;
    message: string;
    hidePrices: boolean;
    otherAddress: string;
  };
  payment: { method: "card" | "apple-pay"; last4: string };
  lines: { kind: BagLine["kind"]; slug: string; name: string; note: string; image: string | null; price: number }[];
  code: string | null;
  quote: Quote;
};

export const ORDER_KEY = "ishira-last-order";
