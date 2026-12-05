import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import PageHero from "@/components/pages/PageHero";
import ArticleBlocks from "@/components/ui/ArticleBlocks";
import { ArrowLink } from "@/components/ui/primitives";
import { silkCare } from "@/content/pages";

export const metadata: Metadata = {
  title: "Silk Care Guide | Ishira",
  description: silkCare.intro,
};

export default function SilkCarePage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Silk care", href: "/silk-care" },
          ]}
          title={silkCare.title}
          intro={silkCare.intro}
        />
        <PageHero src={silkCare.hero} alt="A folded silk saree wrapped in muslin" />
        <div className="container-x pb-section">
          <div className="mx-auto flex max-w-[680px] flex-col gap-10">
            <ArticleBlocks blocks={silkCare.body} />
            <div className="flex flex-col items-start gap-3 border-t border-ink/15 pt-8">
              <p className="t-body-m text-muted">Want more detail? Read the full guide in our Journal.</p>
              <ArrowLink href={silkCare.article}>Caring for silk in the UAE climate</ArrowLink>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
