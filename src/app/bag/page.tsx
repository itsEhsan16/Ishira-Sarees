import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import BagView from "@/components/bag/BagView";

export const metadata: Metadata = {
  title: "Your bag | Ishira",
  robots: { index: false },
};

/** Figma 140:2419 — Bag, and 141:2477 — Empty bag. */
export default function BagPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <BagView />
      </main>
      <Footer />
    </PageMotion>
  );
}
