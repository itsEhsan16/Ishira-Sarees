import type { Metadata } from "next";
import Image from "@/components/ui/SmartImage";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import Accordion from "@/components/ui/Accordion";
import Authenticity from "@/components/weave/Authenticity";
import { ArrowLink } from "@/components/ui/primitives";
import { authenticityPage as a } from "@/content/pages";

export const metadata: Metadata = {
  title: "Authenticity | Ishira",
  description: a.intro,
};

export default function AuthenticityPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Authenticity", href: "/authenticity" },
          ]}
          title={a.title}
          intro={a.intro}
        />

        {/* Silk Mark + detail card */}
        <section className="container-x grid gap-6 pt-6 md:grid-cols-2" data-stagger>
          {[a.silkMark, a.loomCard].map((c, i) => (
            <div key={c.title} className="relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-sand/35 p-8 sm:p-10">
              {i === 0 && (
                <div className="pointer-events-none absolute -right-4 -top-4 hidden size-[110px] opacity-60 sm:block">
                  <Image src="/images/journal/jasmine.png" alt="" fill sizes="110px" className="object-contain" />
                </div>
              )}
              <h2 className="font-serif text-[clamp(28px,2.4vw,34px)] leading-[1.2] text-ink">{c.title}</h2>
              <p className="t-body-l max-w-[520px] text-muted">{c.body}</p>
            </div>
          ))}
        </section>

        <Authenticity />

        {/* FAQ */}
        <section className="container-x grid gap-10 pb-section lg:grid-cols-[minmax(0,420fr)_minmax(0,760fr)] lg:gap-[clamp(40px,7vw,120px)]" aria-labelledby="faq-title">
          <div className="flex flex-col items-start gap-6">
            <h2 id="faq-title" className="t-heading-l text-ink" data-split="lines">
              Questions
            </h2>
            <ArrowLink href="/the-weave">How a Kanjivaram is made</ArrowLink>
          </div>
          <Accordion items={a.faq} first={0} />
        </section>
      </main>
      <Footer />
    </PageMotion>
  );
}
