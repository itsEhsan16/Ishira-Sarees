// Collections page data — Figma 103:1921 "Ishira — Collections".
// Saree counts and the featured sarees come from the live catalogue, so this
// page always agrees with /shop.

import type { CategoryId, ShopProduct } from "@/content/shop";

export const collectionsIntro = {
  breadcrumb: [
    { label: "Home", href: "/" },
    { label: "Collections", href: "/collections" },
  ],
  title: "Collections",
  body: "Three collections: rich bridal silks, light soft silks and classic patterns.",
};

type Feature = {
  id: CategoryId;
  anchor: string;
  number: string;
  title: string;
  shopLabel: string;
  tagline: string;
  body: string;
  specs: { label: string; value: string }[];
  image: string;
  motif: { src: string; w: number; h: number };
  featured: string[];
};

const features: Feature[] = [
  {
    id: "bridal",
    anchor: "bridal",
    number: "01",
    title: "Bridal",
    shopLabel: "Shop Bridal",
    tagline: "For weddings and big days.",
    body: "Heavy silk with rich gold borders of peacocks and vines. Made for weddings and receptions.",
    specs: [
      { label: "Weight", value: "Heavy, 800–950 g" },
      { label: "Zari", value: "Dense, gold on silver" },
      { label: "Wear for", value: "Weddings, receptions" },
    ],
    image: "/images/collection-bridal.jpg",
    motif: { src: "/images/collections/peacock-medallion.png", w: 998, h: 983 },
    featured: ["karuppu-mayil", "pon-thogai", "mayil-kattam"],
  },
  {
    id: "soft-silk",
    anchor: "soft-silk",
    number: "02",
    title: "Soft Silk",
    shopLabel: "Shop Soft Silk",
    tagline: "Light and easy to wear.",
    body: "A lighter weave with slim borders. Good for dinners, Eid and evening events.",
    specs: [
      { label: "Weight", value: "Light, 450–600 g" },
      { label: "Zari", value: "Fine, slim borders" },
      { label: "Wear for", value: "Evenings, gatherings" },
    ],
    image: "/images/collection-soft-silk.jpg",
    motif: { src: "/images/collections/motif-soft-silk.png", w: 773, h: 993 },
    featured: ["manal-kattam", "sevvandhi-annam", "yaanai-rekku"],
  },
  {
    id: "heritage",
    anchor: "heritage-revival",
    number: "03",
    title: "Heritage Revival",
    shopLabel: "Shop Heritage",
    tagline: "Classic patterns, made again.",
    body: "Checks, coin dots and contrast borders from older designs. Made in small numbers.",
    specs: [
      { label: "Weight", value: "Medium, 650–800 g" },
      { label: "Motifs", value: "Checks, buttas, korvai" },
      { label: "Made in", value: "Small batches" },
    ],
    image: "/images/collection-heritage.jpg",
    motif: { src: "/images/shop/illustration-elephant.png", w: 965, h: 762 },
    featured: ["kathiri-annam", "neelam-kasu", "manga-butta"],
  },
];

/** The three collections, with counts and featured sarees from the live catalogue. */
export function collectionFeatures(catalogue: ShopProduct[]) {
  const bySlug = new Map(catalogue.map((p) => [p.slug, p]));
  return features.map((f) => {
    const all = collectionProducts(catalogue, f.id);
    const picked = f.featured.map((s) => bySlug.get(s)).filter((p): p is ShopProduct => !!p && p.stock > 0);
    // fill with other sarees from the collection if a featured one has sold or gone
    const products = [...picked, ...all.filter((p) => p.stock > 0 && !picked.includes(p))].slice(0, f.featured.length);
    return {
      ...f,
      count: all.length,
      href: `/shop?category=${f.id}`,
      page: `/collections/${f.anchor}`,
      products,
    };
  });
}

export type CollectionFeatureData = ReturnType<typeof collectionFeatures>[number];

export const collectionAnchors = () => features.map((f) => f.anchor);

export const getCollection = (catalogue: ShopProduct[], slug: string) => collectionFeatures(catalogue).find((f) => f.anchor === slug);

/** Every saree in a collection, best first. */
export const collectionProducts = (catalogue: ShopProduct[], id: CategoryId) =>
  catalogue.filter((p) => p.categories.includes(id)).sort((a, b) => a.rank - b.rank);

// Each butti links to the Shop filtered by the closest motif filter.
export const buttis = {
  label: "Motifs",
  title: "Shop by motif",
  body: "Small woven patterns, each with its own meaning.",
  items: [
    { name: "Manga butti", meaning: "Abundance", image: "/images/collections/butti-mango.jpg", motif: "Paisley" },
    { name: "Mayil butti", meaning: "Grace", image: "/images/collections/butti-peacock.jpg", motif: "Peacock" },
    { name: "Kili butti", meaning: "Companionship", image: "/images/collections/butti-parrot.jpg", motif: "Parrot" },
    { name: "Poo butti", meaning: "Joy", image: "/images/collections/butti-flower.jpg", motif: "Buttas" },
    { name: "Mathulai butti", meaning: "Prosperity", image: "/images/collections/butti-pomegranate.jpg", motif: "Buttas" },
    { name: "Kasu butti", meaning: "Good fortune", image: "/images/collections/butti-coin.jpg", motif: "Buttas" },
  ],
};

export const occasionCta = {
  label: "Need help?",
  title: ["Not sure what to pick?"],
  body: "Tell us the occasion and we'll send you a shortlist within a day.",
  cta: { label: "Get suggestions", href: "/contact" },
  image: "/images/collections/occasion-bg.jpg",
};
