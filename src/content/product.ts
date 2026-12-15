// Product detail data — Figma 105:1925 "Ishira — Product · Mayil Kattam".
// The live product comes from the store (src/lib/data); `toDetail` adds what the
// page shows on top of it. `seedDetail` builds the first copy of each saree's
// text for a new store: Mayil Kattam carries the exact Figma copy and gallery,
// every other saree gets text built from its seed entry.
// TODO(client): replace the generated copy, specs and stock with real data.

import { categories as seedCategories, type SeedProduct, type ShopProduct } from "@/content/shop";
import type { Category, GalleryImage, Product, Spec } from "@/lib/data/types";

export type { GalleryImage };

export type ProductDetail = Product & {
  categoryId: string;
  categoryLabel: string;
  eyebrow: string;
  swatch: string;
  sections: { title: string; body: string }[];
  woven: Spec[];
};

/** Swatch colour per colour facet (the Figma swatch for Arakku red is #7A141A). */
const SWATCH: Record<string, string> = {
  Red: "#7a141a",
  Green: "#1f5a3a",
  Yellow: "#c99a1c",
  Pink: "#c2577a",
  Purple: "#4d2457",
  Blue: "#1d4f63",
  Black: "#1b1715",
  Ivory: "#efe5cf",
  Orange: "#d9714a",
  Neutral: "#cdb894",
};

const WEIGHT: Record<string, string> = {
  bridal: "820 g",
  "soft-silk": "520 g",
  heritage: "720 g",
  new: "680 g",
  gifts: "600 g",
};

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "Arakku red · Peacock border" → "Arakku red Kanjivaram with a peacock border" */
const taglineFrom = (detail: string) => {
  const [colour, rest] = detail.split(" · ");
  return rest ? `${colour} Kanjivaram with ${/^[aeiou]/i.test(rest) ? "an" : "a"} ${lower(rest)}` : `${colour} Kanjivaram`;
};

const commonSections = (care: string) => [
  {
    title: "Fabric & zari",
    body: "Pure mulberry silk. The zari is silk thread wrapped in silver and coated in gold, so it keeps its shine for years.",
  },
  { title: "Care", body: care },
  {
    title: "Delivery & returns",
    body: "Free, insured delivery across the UAE in 2–4 days. Return unworn sarees within 7 days with the Silk Mark tag on.",
  },
];

const CARE = "Dry clean only. Store in muslin, out of direct sun. Refold it a new way every few months so the zari doesn't crack.";

const mayilKattam: Partial<SeedDetail> = {
  tagline: "Red silk saree with a gold peacock border",
  colourName: "Arakku red",
  stock: 1,
  gallery: [
    { src: "/images/hero.jpg", alt: "Mayil Kattam draped over a carved wooden chair" },
    { src: "/images/product-1.jpg", alt: "Mayil Kattam folded, showing the peacock border" },
    { src: "/images/banner.jpg", alt: "Close-up of the gold zari peacocks" },
    { src: "/images/story-korvai.jpg", alt: "The korvai border joined to the body" },
    { src: "/images/product/anatomy.jpg", alt: "The parts of the saree: body, border and pallu" },
  ],
  description:
    "Deep red silk with a wide gold border of peacocks. Mayil means peacock in Tamil. Handwoven in Kanchipuram over 21 days.",
  specs: [
    { label: "Length", value: "6.2 m, incl. 0.8 m blouse piece" },
    { label: "Weight", value: "820 g" },
    { label: "Silk", value: "Pure mulberry, 3-ply yarn" },
    { label: "Zari", value: "Silver core, gold gilt" },
    { label: "Border", value: "Joined by hand" },
    { label: "Woven in", value: "Kanchipuram · 21 days on the loom" },
    { label: "Certification", value: "Silk Mark certified" },
    { label: "Care", value: "Dry clean only · store in muslin" },
  ],
};

type SeedDetail = Pick<Product, "tagline" | "colourName" | "stock" | "gallery" | "description" | "specs">;

/** First copy of a saree's page text, for seeding a new store. */
export function seedDetail(p: SeedProduct): SeedDetail {
  const cat = seedCategories.find((c) => c.id === p.categories[0]);
  const [colourName] = p.detail.split(" · ");
  const base: SeedDetail = {
    tagline: taglineFrom(p.detail),
    colourName,
    stock: 1,
    gallery: [
      { src: p.image, alt: `${p.name}, folded` },
      ...(p.hoverImage ? [{ src: p.hoverImage, alt: `${p.name}, draped` }] : []),
    ],
    description: `Pure silk Kanjivaram: ${lower(p.detail.replace(" · ", ", "))}. Handwoven in Kanchipuram.`,
    specs: [
      { label: "Length", value: "6.2 m, incl. 0.8 m blouse piece" },
      { label: "Weight", value: WEIGHT[cat?.id ?? ""] ?? "700 g" },
      { label: "Silk", value: "Pure mulberry, 3-ply yarn" },
      { label: "Zari", value: "Silver core, gold gilt" },
      { label: "Border", value: p.weave === "Korvai" ? "Joined by hand" : "Woven in" },
      { label: "Woven in", value: "Kanchipuram" },
      { label: "Certification", value: "Silk Mark certified" },
      { label: "Care", value: "Dry clean only · store in muslin" },
    ],
  };
  return p.slug === "mayil-kattam" ? { ...base, ...mayilKattam } : base;
}

/** What the product page shows, built from the stored product. */
export function toDetail(p: Product, cats: Category[]): ProductDetail {
  const cat = cats.find((c) => c.id === p.categories[0]);
  const categoryLabel = cat?.label ?? "Sarees";
  const sections = commonSections(CARE);
  if (p.story.trim()) sections.unshift({ title: "The story", body: p.story.trim() });
  return {
    ...p,
    categoryId: cat?.id ?? "all",
    categoryLabel,
    eyebrow: [p.tag, cat?.label].filter(Boolean).join(" · "),
    swatch: SWATCH[p.colour] ?? "#7a141a",
    sections,
    woven: p.specs,
  };
}

/** Four in-stock sarees from the same collection first, then others to fill. */
export function relatedTo(p: Pick<ShopProduct, "slug" | "categories">, list: ShopProduct[]): ShopProduct[] {
  const pool = list.filter((x) => x.slug !== p.slug && x.stock > 0);
  const same = pool.filter((x) => x.categories.includes(p.categories[0]));
  const rest = pool.filter((x) => !same.includes(x));
  return [...same, ...rest].slice(0, 4);
}

export const perks = [
  { icon: "/images/product/perk-delivery.svg", text: "Free delivery in 2–4 days across the UAE" },
  { icon: "/images/product/perk-silkmark.svg", text: "Silk Mark certified pure silk" },
  { icon: "/images/product/perk-returns.svg", text: "Easy returns within 7 days" },
];

/** Seed value; the live price is in store settings (admin → Settings). */
export const BLOUSE_TAILORING_AED = 250;

// TODO(client): real WhatsApp business number
export const WHATSAPP = "https://wa.me/97140000000";
