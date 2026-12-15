// Shop page data — Figma 101:1777 "Ishira — Shop".
// The catalogue is the 8 real sarees (client photos, shared with the homepage)
// followed by the 12 sample sarees from the Figma Shop page.
// The live catalogue now comes from the store (src/lib/data). The saree list
// below is only the seed: it fills a new store on first run and supabase/seed.sql.
// TODO(client): facet values, detail lines and AED prices are placeholders
// until the client sends the real catalogue.

import { bestsellers, type Product } from "@/content/home";
import type { CatalogueItem } from "@/lib/data/types";

export const shopIntro = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
  ],
  title: "Kanjivaram Sarees",
  body: "Pure silk sarees, handwoven in Kanchipuram. Free delivery across the UAE.",
};

export const categories = [
  { id: "all", label: "All sarees" },
  { id: "bridal", label: "Bridal" },
  { id: "soft-silk", label: "Soft Silk" },
  { id: "heritage", label: "Heritage Revival" },
  { id: "new", label: "New Weaves" },
  { id: "gifts", label: "Gifts" },
] as const;

/** Category ids are managed in the admin, so any string. */
export type CategoryId = string;

/** Filterable attributes (the dropdowns in the filter bar). */
export const facets = {
  colour: { label: "Colour", options: ["Red", "Green", "Yellow", "Pink", "Purple", "Blue", "Black", "Ivory", "Orange", "Neutral"] },
  motif: { label: "Motif", options: ["Peacock", "Swan", "Elephant", "Parrot", "Paisley", "Checks", "Buttas"] },
  price: { label: "Price", options: ["Under AED 4,000", "AED 4,000 – 5,000", "AED 5,000 – 6,000", "Over AED 6,000"] },
  occasion: { label: "Occasion", options: ["Wedding", "Festive", "Evening", "Gifting"] },
  weave: { label: "Weave", options: ["Korvai", "Kattam", "Butta", "Zari border"] },
} as const;

export type FacetId = keyof typeof facets;

export const priceBand = (aed: number) =>
  aed < 4000 ? facets.price.options[0]
  : aed < 5000 ? facets.price.options[1]
  : aed < 6000 ? facets.price.options[2]
  : facets.price.options[3];

/** A saree as cards, filters and the bag see it (live data from the store). */
export type ShopProduct = CatalogueItem;

/** A saree in the seed list below. */
export type SeedProduct = Product & {
  categories: CategoryId[];
  colour: string;
  motif: string;
  occasion: string[];
  weave: string;
  /** featured order (lower first) */
  rank: number;
};

type Attrs = Pick<SeedProduct, "categories" | "colour" | "motif" | "occasion" | "weave">;

// Facets for the 8 real sarees, read from the photos.
const realAttrs: Record<string, Attrs> = {
  mayuri: { categories: ["heritage"], colour: "Green", motif: "Peacock", occasion: ["Festive", "Wedding"], weave: "Korvai" },
  indraneela: { categories: ["new"], colour: "Purple", motif: "Buttas", occasion: ["Evening", "Festive"], weave: "Butta" },
  kanakavalli: { categories: ["new", "gifts"], colour: "Yellow", motif: "Paisley", occasion: ["Festive", "Gifting"], weave: "Zari border" },
  "paavala-megam": { categories: ["heritage"], colour: "Orange", motif: "Checks", occasion: ["Evening", "Festive"], weave: "Kattam" },
  "rudra-aazhi": { categories: ["heritage"], colour: "Blue", motif: "Buttas", occasion: ["Festive"], weave: "Korvai" },
  shyama: { categories: ["new"], colour: "Black", motif: "Buttas", occasion: ["Evening"], weave: "Butta" },
  kanakambari: { categories: ["soft-silk", "gifts"], colour: "Orange", motif: "Checks", occasion: ["Gifting", "Festive"], weave: "Kattam" },
  chandhana: { categories: ["bridal"], colour: "Neutral", motif: "Checks", occasion: ["Wedding", "Festive"], weave: "Kattam" },
};

const real: SeedProduct[] = bestsellers.map((p, i) => ({ ...p, ...realAttrs[p.slug], rank: i }));

const img = (file: string) => `/images/${file}`;

// The 12 sample sarees from the Figma Shop page.
const samples: SeedProduct[] = [
  { slug: "mayil-kattam", name: "Mayil Kattam", detail: "Arakku red · Peacock border", priceAed: 4850, tag: "Bestseller", image: img("product-1.jpg"), categories: ["bridal"], colour: "Red", motif: "Peacock", occasion: ["Wedding"], weave: "Zari border" },
  { slug: "annam-korvai", name: "Annam Korvai", detail: "Parrot green · Rani pink korvai", priceAed: 5600, tag: "Handloom", image: img("product-2.jpg"), categories: ["heritage"], colour: "Green", motif: "Swan", occasion: ["Festive", "Wedding"], weave: "Korvai" },
  { slug: "manga-butta", name: "Manga Butta", detail: "Turmeric · Maroon border", priceAed: 3950, image: img("product-3.jpg"), categories: ["soft-silk", "gifts"], colour: "Yellow", motif: "Paisley", occasion: ["Festive", "Gifting"], weave: "Butta" },
  { slug: "yaanai-rekku", name: "Yaanai Rekku", detail: "Dusty rose · Elephant border", priceAed: 4400, image: img("product-4.jpg"), categories: ["heritage"], colour: "Pink", motif: "Elephant", occasion: ["Evening", "Festive"], weave: "Zari border" },
  { slug: "kathiri-annam", name: "Kathiri Annam", detail: "Aubergine · Swan border, checks", priceAed: 5200, tag: "New Weave", image: img("shop/kathiri-annam.jpg"), categories: ["new"], colour: "Purple", motif: "Swan", occasion: ["Evening", "Festive"], weave: "Kattam" },
  { slug: "pon-thogai", name: "Pon Thogai", detail: "Ivory · Wide gold peacock border", priceAed: 6450, tag: "Bridal", image: img("shop/pon-thogai.jpg"), categories: ["bridal"], colour: "Ivory", motif: "Peacock", occasion: ["Wedding"], weave: "Zari border" },
  { slug: "karuppu-mayil", name: "Karuppu Mayil", detail: "Black · Gold peacock vine border", priceAed: 6900, tag: "Bridal", image: img("shop/karuppu-mayil.jpg"), categories: ["bridal"], colour: "Black", motif: "Peacock", occasion: ["Wedding", "Evening"], weave: "Zari border" },
  { slug: "sevvandhi-annam", name: "Sevvandhi Annam", detail: "Peach · Silver-gold swan border", priceAed: 4250, image: img("shop/sevvandhi-annam.jpg"), categories: ["soft-silk", "gifts"], colour: "Orange", motif: "Swan", occasion: ["Evening", "Gifting"], weave: "Zari border" },
  { slug: "mambazha-pachai", name: "Mambazha Pachai", detail: "Mango green · Magenta paisley border", priceAed: 4150, image: img("shop/mambazha-pachai.jpg"), categories: ["heritage"], colour: "Green", motif: "Paisley", occasion: ["Festive"], weave: "Korvai" },
  { slug: "neelam-kasu", name: "Neelam Kasu", detail: "Teal · Coin buttas, elephant border", priceAed: 4750, tag: "New Weave", image: img("shop/neelam-kasu.jpg"), categories: ["new"], colour: "Blue", motif: "Elephant", occasion: ["Festive", "Evening"], weave: "Butta" },
  { slug: "rani-kili", name: "Rani Kili", detail: "Rani pink · Green parrot korvai", priceAed: 5350, image: img("shop/rani-kili.jpg"), categories: ["heritage"], colour: "Pink", motif: "Parrot", occasion: ["Wedding", "Festive"], weave: "Korvai" },
  { slug: "manal-kattam", name: "Manal Kattam", detail: "Sand · Copper diamond border", priceAed: 3450, tag: "Soft Silk", image: img("shop/manal-kattam.jpg"), categories: ["soft-silk", "gifts"], colour: "Neutral", motif: "Checks", occasion: ["Gifting", "Evening"], weave: "Kattam" },
].map((p, i) => ({ ...p, rank: real.length + i }) as SeedProduct);

export const seedCatalogue: SeedProduct[] = [...real, ...samples];

export const sortOptions = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name: A – Z" },
] as const;

export type SortId = (typeof sortOptions)[number]["id"];

export const PAGE_SIZE = 12;

export const helpChoosing = {
  label: "Dubai studio",
  title: "Need help choosing?",
  body: "Tell us the occasion and we'll suggest sarees. Or visit our studio to see them in person.",
  primary: { label: "Book a visit", href: "/draping-studio" },
  // TODO(client): real WhatsApp business number
  whatsapp: { label: "Chat on WhatsApp", href: "https://wa.me/97140000000" },
  image: "/images/ig-1.jpg",
};
