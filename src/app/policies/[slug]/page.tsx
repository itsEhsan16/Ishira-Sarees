import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import ArticleBlocks from "@/components/ui/ArticleBlocks";
import { ArrowLink } from "@/components/ui/primitives";
import { getPolicy, policies } from "@/content/policies";
import { formatStoryDate } from "@/content/journal";

// Every slug is prerendered below. Render the whole page at once (no streamed
// part) so the scroll reveals in PageMotion find all their elements.
export const instant = false;

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const p = getPolicy((await props.params).slug);
  return p ? { title: `${p.title} | Ishira`, description: p.intro } : {};
}

/** One layout for every policy: side list of the four, then the text. */
export default async function PolicyPage(props: PageProps<"/policies/[slug]">) {
  const p = getPolicy((await props.params).slug);
  if (!p) notFound();

  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Policies", href: "/policies/shipping" },
            { label: p.label, href: `/policies/${p.slug}` },
          ]}
          title={p.title}
          intro={p.intro}
        />
        <div className="container-x grid gap-12 pb-section pt-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-[clamp(40px,8vw,140px)]">
          <nav aria-label="Policies" className="self-start lg:sticky lg:top-24">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 lg:flex-col lg:border-l lg:border-ink/15">
              {policies.map((o) => {
                const on = o.slug === p.slug;
                return (
                  <li key={o.slug}>
                    <Link
                      href={`/policies/${o.slug}`}
                      aria-current={on ? "page" : undefined}
                      className={`t-ui block transition-colors lg:-ml-px lg:border-l lg:pl-5 ${
                        on ? "text-primary lg:border-primary" : "text-muted hover:text-ink lg:border-transparent"
                      }`}
                    >
                      {o.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <article className="flex max-w-[720px] flex-col gap-10">
            <p className="t-label text-gold">
              Last updated <time dateTime={p.updated}>{formatStoryDate(p.updated)}</time>
            </p>
            <ArticleBlocks blocks={p.body} />
            <div className="flex flex-col items-start gap-3 border-t border-ink/15 pt-8">
              <p className="t-body-m text-muted">Still have a question?</p>
              <ArrowLink href="/contact">Contact us</ArrowLink>
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
