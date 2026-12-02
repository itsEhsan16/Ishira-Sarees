// Product detail data — Figma 105:1925 "Ishira — Product · Mayil Kattam".
// Mayil Kattam carries the exact Figma copy and gallery; every other saree gets
// details built from its catalogue entry.
// TODO(client): replace the generated copy, specs and stock with real data.

import { catalogue, categories, type ShopProduct } from "@/content/shop";

export type GalleryImage = { src: string; alt: string };

export type ProductDetail = ShopProduct & {
  categoryId: string;
  categoryLabel: string;
  eyebrow: string;
  tagline: string;
  colourName: string;
  swatch: string;
  stock: number;
  gallery: GalleryImage[];
  description: string;
  sections: { title: string; body: string }[];
  woven: { label: string; value: string }[];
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

const mayilKattam: Partial<ProductDetail> = {
  eyebrow: "Bestseller · Bridal",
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
  woven: [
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

export function getProduct(slug: string): ProductDetail | undefined {
  const p = catalogue.find((x) => x.slug === slug);
  if (!p) return undefined;
  const cat = categories.find((c) => c.id === p.categories[0])!;
  const [colourName] = p.detail.split(" · ");

  const base: ProductDetail = {
    ...p,
    categoryId: cat.id,
    categoryLabel: cat.label,
    eyebrow: [p.tag, cat.label].filter(Boolean).join(" · "),
    tagline: taglineFrom(p.detail),
    colourName,
    swatch: SWATCH[p.colour] ?? "#7a141a",
    stock: 1,
    gallery: [
      { src: p.image, alt: `${p.name}, folded` },
      ...(p.hoverImage ? [{ src: p.hoverImage, alt: `${p.name}, draped` }] : []),
    ],
    description: `Pure silk Kanjivaram: ${lower(p.detail.replace(" · ", ", "))}. Handwoven in Kanchipuram.`,
    sections: commonSections(CARE),
    woven: [
      { label: "Length", value: "6.2 m, incl. 0.8 m blouse piece" },
      { label: "Weight", value: WEIGHT[cat.id] ?? "700 g" },
      { label: "Silk", value: "Pure mulberry, 3-ply yarn" },
      { label: "Zari", value: "Silver core, gold gilt" },
      { label: "Border", value: p.weave === "Korvai" ? "Joined by hand" : "Woven in" },
      { label: "Woven in", value: "Kanchipuram" },
      { label: "Certification", value: "Silk Mark certified" },
      { label: "Care", value: "Dry clean only · store in muslin" },
    ],
  };

  return slug === "mayil-kattam" ? { ...base, ...mayilKattam } : base;
}

export const productSlugs = () => catalogue.map((p) => p.slug);

/** Four sarees from the same collection first, then others to fill. */
export function relatedTo(p: ProductDetail): ShopProduct[] {
  const same = catalogue.filter((x) => x.slug !== p.slug && x.categories.includes(p.categories[0]));
  const rest = catalogue.filter((x) => x.slug !== p.slug && !same.includes(x));
  return [...same, ...rest].slice(0, 4);
}

export const perks = [
  { icon: "/images/product/perk-delivery.svg", text: "Free delivery in 2–4 days across the UAE" },
  { icon: "/images/product/perk-silkmark.svg", text: "Silk Mark certified pure silk" },
  { icon: "/images/product/perk-returns.svg", text: "Easy returns within 7 days" },
];

export const BLOUSE_TAILORING_AED = 250;

// TODO(client): real WhatsApp business number
export const WHATSAPP = "https://wa.me/97140000000";
