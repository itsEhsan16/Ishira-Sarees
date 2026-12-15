import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import ZariBorder from "@/components/home/ZariBorder";
import CollectionsHeader from "@/components/collections/CollectionsHeader";
import CollectionFeature from "@/components/collections/CollectionFeature";
import ShopByMotif from "@/components/collections/ShopByMotif";
import OccasionCta from "@/components/collections/OccasionCta";
import { collectionFeatures } from "@/content/collections";
import { getCatalogue } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Collections — Bridal, Soft Silk & Heritage Revival | Ishira",
  description:
    "Three ways to wear a Kanjivaram: heavy bridal silks, light soft silks and heritage weaves brought back to the loom. Delivered across the UAE.",
};

/** Figma 103:1921 — Ishira — Collections */
export default async function CollectionsPage() {
  const collections = collectionFeatures(await getCatalogue());
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <CollectionsHeader collections={collections} />
        <ZariBorder variant="zari-footer" />
        {collections.map((f, i) => (
          <CollectionFeature key={f.id} feature={f} flip={i % 2 === 1} />
        ))}
        <ShopByMotif />
        <OccasionCta />
      </main>
      <Footer />
    </PageMotion>
  );
}
