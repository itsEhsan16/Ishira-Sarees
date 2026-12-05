import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import PageHero from "@/components/pages/PageHero";
import ArticleBlocks from "@/components/ui/ArticleBlocks";
import WeaveCta from "@/components/weave/WeaveCta";
import { about } from "@/content/pages";

export const metadata: Metadata = {
  title: "Our Story | Ishira",
  description: about.intro,
};

export default function AboutPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Our story", href: "/about" },
          ]}
          title={about.title}
          intro={about.intro}
        />
        <PageHero src={about.hero} alt="A painted mural of women in silk sarees" />

        <div className="container-x">
          <ArticleBlocks blocks={about.body} className="mx-auto max-w-[680px]" />
        </div>

        {/* What we stand for */}
        <section className="container-x pt-section" aria-labelledby="values-title">
          <h2 id="values-title" className="t-heading-l text-center text-ink" data-split="lines">
            What we stand for
          </h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-3" data-stagger>
            {about.values.map((v) => (
              <li key={v.title} className="flex flex-col gap-3.5 rounded-[14px] border border-ink/15 px-7 py-8">
                <h3 className="t-title-card text-ink">{v.title}</h3>
                <p className="t-body-m text-muted">{v.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <WeaveCta />
      </main>
      <Footer />
    </PageMotion>
  );
}
