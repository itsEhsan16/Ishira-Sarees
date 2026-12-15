// First data for a new store, built from the site's content files so a fresh
// store shows exactly the sarees, prices and collections the site had before.
// Used by the local driver on first run and by scripts/make-seed-sql.ts.

import { categories as seedCategories, seedCatalogue } from "@/content/shop";
import { BLOUSE_TAILORING_AED, seedDetail } from "@/content/product";
import type { Category, Coupon, Product, StoreSettings } from "./types";

const NOW = "2026-12-01T00:00:00.000Z";

const DESCRIPTIONS: Record<string, string> = {
  bridal: "Heavy silk with rich gold borders, for weddings and receptions.",
  "soft-silk": "Lighter sarees with slim borders, easy to wear.",
  heritage: "Classic checks, buttas and contrast borders.",
  new: "The latest sarees from the loom.",
  gifts: "Sarees that make a good gift.",
};

export function seedCategoriesList(): Category[] {
  return seedCategories
    .filter((c) => c.id !== "all")
    .map((c, i) => ({ id: c.id, label: c.label, description: DESCRIPTIONS[c.id] ?? "", sortOrder: i }));
}

export function seedProducts(): Product[] {
  return seedCatalogue.map((p, i) => {
    const d = seedDetail(p);
    return {
      id: `prod_${p.slug}`,
      slug: p.slug,
      name: p.name,
      detail: p.detail,
      tagline: d.tagline,
      description: d.description,
      story: "",
      priceAed: p.priceAed,
      tag: p.tag,
      image: p.image,
      hoverImage: p.hoverImage,
      imagePosition: p.imagePosition,
      gallery: d.gallery,
      categories: [...p.categories],
      colour: p.colour,
      colourName: d.colourName,
      motif: p.motif,
      occasion: [...p.occasion],
      weave: p.weave,
      specs: d.specs,
      stock: d.stock,
      lowStockThreshold: 1,
      soldCount: 0,
      status: "active",
      // the 8 client sarees are the homepage bestsellers
      isFeatured: i < 8,
      rank: p.rank,
      createdAt: NOW,
      updatedAt: NOW,
    };
  });
}

export function seedSettings(): StoreSettings {
  return {
    standardDeliveryAed: 0,
    sameDayAed: 50,
    giftBoxAed: 75,
    tailoringAed: BLOUSE_TAILORING_AED,
    freeDeliveryOverAed: 0,
    defaultLowStock: 1,
    vatRate: 5,
    contactEmail: "hello@ishira.ae",
    whatsapp: "+971 4 000 0000",
    // TODO(client): legal name, address and TRN for invoices
    seller: {
      legalName: "Ishira Trading LLC",
      address: "Dubai Design District, Dubai, UAE",
      trn: "",
      phone: "+971 4 000 0000",
      email: "hello@ishira.ae",
    },
  };
}

export function seedCoupons(): Coupon[] {
  return [
    {
      id: "coupon_welcome10",
      code: "WELCOME10",
      type: "percent",
      value: 10,
      active: true,
      startsAt: null,
      expiresAt: null,
      minOrderAed: 0,
      usageLimit: null,
      usedCount: 0,
      createdAt: NOW,
    },
  ];
}
