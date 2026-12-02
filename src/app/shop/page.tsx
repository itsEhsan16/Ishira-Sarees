import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import ShopBrowser from "@/components/shop/ShopBrowser";
import HelpChoosing from "@/components/shop/HelpChoosing";

export const metadata: Metadata = {
  title: "Kanjivaram Silk Sarees | Ishira",
  description:
    "Pure mulberry silk Kanjivaram sarees, woven by hand in Kanchipuram and chosen piece by piece. Delivered across the UAE. Prices in AED.",
};

/** Figma 101:1777 — Ishira — Shop */
export default function ShopPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <ShopBrowser />
        <HelpChoosing />
      </main>
      <Footer />
    </PageMotion>
  );
}
