// Bag, checkout and order data — Figma 140:2190 (drawer), 140:2419 (bag),
// 135:2188 (checkout), 141:2267 (order confirmed), 141:2477 (empty bag).
// Product prices, fees and discount codes are live data from the store; the
// server re-prices every order (src/lib/pricing.ts).

import type { CatalogueItem, GiftCardItem, BagItem, PublicSettings } from "@/lib/data/types";
import type { ShopProduct } from "@/content/shop";

export type { BagItem, GiftCardItem, SareeItem, DeliveryMethod, Wrap, Quote, Order } from "@/lib/data/types";
export { EMIRATES } from "@/lib/data/types";

export const GIFT_MESSAGE_MAX = 200;

// Used in fixed page copy (policies, studio). Live fees are in store settings.
// TODO(client): real WhatsApp business number
export const WHATSAPP_DISPLAY = "+971 4 000 0000";
export const SAME_DAY_AED = 50;

export const trustPoints = ["Silk Mark certified pure silk", "Free, insured delivery across the UAE", "Easy returns within 7 days"];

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
  /** true when the saree has sold out since it was added */
  soldOut: boolean;
  product?: ShopProduct;
  gift?: GiftCardItem;
};

export const blouseLabel = (tailored: boolean) => (tailored ? "Tailored blouse" : "Unstitched blouse");

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export const giftCardWhen = (g: GiftCardItem) => (g.date ? `Sent ${shortDate(g.date)}` : "Sent today");

/** Turns a saved bag item into a line, using the live catalogue. */
export const toLine = (
  item: BagItem,
  find: (slug: string) => CatalogueItem | undefined,
  settings: Pick<PublicSettings, "tailoringAed">,
): BagLine | null => {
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
      soldOut: false,
      gift: item,
    };
  }
  const product = find(item.slug);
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
    price: product.priceAed + (item.tailored ? settings.tailoringAed : 0),
    soldOut: product.stock < 1,
    product,
  };
};

export const sareeCount = (n: number) => `${n} ${n === 1 ? "saree" : "sarees"}`;

/** "2 sarees", or "3 items" once a gift card is in the bag. */
export const lineCount = (lines: { kind: BagLine["kind"] }[]) =>
  lines.every((l) => l.kind === "saree") ? sareeCount(lines.length) : `${lines.length} ${lines.length === 1 ? "item" : "items"}`;
