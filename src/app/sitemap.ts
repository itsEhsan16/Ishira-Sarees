import type { MetadataRoute } from "next";
import { getCatalogue } from "@/lib/catalogue";
import { collectionAnchors } from "@/content/collections";
import { allStories } from "@/content/journal";
import { policies } from "@/content/policies";

const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://ishira.ae").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/collections", "/the-weave", "/journal", "/about", "/authenticity", "/silk-care", "/draping-studio", "/gift-cards", "/contact"];
  const products = await getCatalogue();
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...collectionAnchors().map((a) => ({ url: `${base}/collections/${a}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...allStories.map((s) => ({ url: `${base}/journal/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...policies.map((p) => ({ url: `${base}/policies/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
