import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import JournalBrowser from "@/components/journal/JournalBrowser";
import JournalNewsletter from "@/components/journal/JournalNewsletter";

export const metadata: Metadata = {
  title: "Journal — Silk Care, Draping and Craft | Ishira",
  description: "Guides on silk care, draping and how Kanjivaram sarees are made.",
};

/** Figma 109:1968 — Ishira — Journal */
export default function JournalPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <JournalBrowser />
        <JournalNewsletter />
      </main>
      <Footer />
    </PageMotion>
  );
}
