import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import ZariBorder from "@/components/home/ZariBorder";
import WeaveHero from "@/components/weave/WeaveHero";
import WeaveIntro from "@/components/weave/WeaveIntro";
import WeaveChapters from "@/components/weave/WeaveChapters";
import Anatomy from "@/components/weave/Anatomy";
import Authenticity from "@/components/weave/Authenticity";
import WeaveCta from "@/components/weave/WeaveCta";

export const metadata: Metadata = {
  title: "The Weave — How a Kanjivaram Is Made | Ishira",
  description:
    "From cocoon to korvai: the seven stages of a hand-woven Kanjivaram, the parts of a saree, and four signs of a true one.",
};

/** Figma 107:1964 — Ishira — The Weave */
export default function TheWeavePage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <WeaveHero />
        <ZariBorder variant="zari-footer" />
        <WeaveIntro />
        <WeaveChapters />
        <Anatomy />
        <ZariBorder variant="checks" />
        <Authenticity />
        <WeaveCta />
      </main>
      <Footer />
    </PageMotion>
  );
}
