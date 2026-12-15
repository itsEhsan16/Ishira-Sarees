import "server-only";
import { cacheTag } from "next/cache";
import { db } from "@/lib/data";
import type { CatalogueItem, Category, Product, PublicSettings } from "@/lib/data/types";

/*
 * Cached reads for the storefront. Admin changes call updateTag() with these
 * tags (see src/lib/tags.ts), so the shop updates as soon as a change is saved.
 */

export const toCatalogueItem = (p: Product): CatalogueItem => ({
  slug: p.slug,
  name: p.name,
  detail: p.detail,
  priceAed: p.priceAed,
  tag: p.tag,
  image: p.image,
  hoverImage: p.hoverImage,
  imagePosition: p.imagePosition,
  categories: p.categories,
  colour: p.colour,
  motif: p.motif,
  occasion: p.occasion,
  weave: p.weave,
  rank: p.rank,
  stock: p.stock,
  isFeatured: p.isFeatured,
  lowStockThreshold: p.lowStockThreshold,
});

/** Every saree on sale, best first. */
export async function getCatalogue(): Promise<CatalogueItem[]> {
  "use cache";
  cacheTag("products");
  return (await db.products.list()).filter((p) => p.status === "active").map(toCatalogueItem);
}

/** One saree on sale, with everything the product page shows. */
export async function getActiveProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("products");
  const p = await db.products.get(slug);
  return p && p.status === "active" ? p : null;
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");
  return db.categories.list();
}

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheTag("settings");
  const s = await db.settings.get();
  return {
    standardDeliveryAed: s.standardDeliveryAed,
    sameDayAed: s.sameDayAed,
    giftBoxAed: s.giftBoxAed,
    tailoringAed: s.tailoringAed,
    freeDeliveryOverAed: s.freeDeliveryOverAed,
    whatsapp: s.whatsapp,
    vatRate: s.vatRate,
  };
}
