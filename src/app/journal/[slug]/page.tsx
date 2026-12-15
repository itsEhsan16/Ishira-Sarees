import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import { MaskIcon } from "@/components/ui/primitives";
import StoryCard from "@/components/journal/StoryCard";
import ShareLinks from "@/components/journal/ShareLinks";
import { allStories, categoryLabel, formatStoryDate, getStory, stories } from "@/content/journal";
import { articles } from "@/content/articles";
import { Block } from "@/components/ui/ArticleBlocks";

export function generateStaticParams() {
  return allStories.filter((s) => articles[s.slug]).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const s = getStory(slug);
  if (!s || !articles[slug]) return {};
  return {
    title: `${s.title} | Ishira Journal`,
    description: articles[slug].lede,
    openGraph: { title: s.title, description: articles[slug].lede, images: [articles[slug].hero ?? s.image], type: "article" },
  };
}

/**
 * Figma 109:2088 — Ishira — Journal · Article (template for every story).
 * Everything that depends on the URL streams in behind <Suspense>, as on the product page.
 */
export default function ArticlePage(props: PageProps<"/journal/[slug]">) {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <ArticleBody params={props.params} />
        </Suspense>
      </main>
      <Footer />
    </PageMotion>
  );
}

// No data-reveal / data-split here: this part can stream in after the page's
// motion has been set up, so it must render fully visible on its own.
async function ArticleBody({ params }: { params: PageProps<"/journal/[slug]">["params"] }) {
  const { slug } = await params;
  const s = getStory(slug);
  const a = articles[slug];
  if (!s || !a) notFound();

  const hero = a.hero ?? s.image;
  const others = allStories.filter((x) => x.slug !== slug);
  const related = a.related
    ? a.related.map(getStory).filter((x): x is NonNullable<typeof x> => !!x)
    : [...stories.filter((x) => x.slug !== slug && x.category !== s.category), ...others].filter(
        (x, i, arr) => arr.indexOf(x) === i,
      );

  return (
    <article>
      {/* Header */}
      <header className="container-x flex flex-col items-center gap-[22px] pb-14 pt-section text-center">
        <Link href="/journal" className="t-ui group inline-flex items-center gap-2.5 text-ink">
          <MaskIcon src="/icons/back.svg" size={16} className="transition-transform duration-500 ease-(--ease-silk) group-hover:-translate-x-1" />
          <span className="link-u">Back to Journal</span>
        </Link>
        <p className="t-label whitespace-pre text-gold">
          {categoryLabel(s.category)}  ·  {s.minutes} min read
        </p>
        <h1 className="max-w-[900px] font-display text-[clamp(44px,5vw,72px)] leading-none tracking-[0.01em] text-ink">{s.title}</h1>
        <p className="max-w-[760px] font-serif text-[clamp(21px,1.8vw,26px)] font-light italic leading-[1.15] tracking-[-0.01em] text-primary">
          {a.lede}
        </p>
        <p className="whitespace-pre text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
          By Ishira  ·  <time dateTime={s.date}>{formatStoryDate(s.date)}</time>
        </p>
        <div className="relative h-[56px] w-[300px]" aria-hidden>
          <Image src="/images/shop/illustration-divider.png" alt="" fill sizes="300px" className="object-contain" />
        </div>
      </header>

      {/* Hero image */}
      <div className="container-x pb-20">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[1360/640]">
          <Image src={hero} alt={s.imageAlt} fill priority sizes="(min-width: 1440px) 1360px, 100vw" className="object-cover" />
        </div>
      </div>

      {/* Body */}
      <div className="container-x pb-[100px]">
        <div className="mx-auto flex max-w-[680px] flex-col gap-7">
          {a.body.map((b, i) => (
            <Block key={i} block={b} />
          ))}
          <ShareLinks title={s.title} path={`/journal/${s.slug}`} image={hero} />
        </div>
      </div>

      {/* Keep reading */}
      <section className="relative overflow-hidden bg-sand/35 pb-[120px] pt-[100px]" aria-labelledby="keep-reading-title">
        <div className="pointer-events-none absolute right-5 top-5 hidden aspect-square w-[clamp(100px,10.4vw,150px)] -scale-x-100 md:block">
          <Image src="/images/collections/corner.png" alt="" fill sizes="150px" className="object-contain" />
        </div>
        <div className="container-x relative flex flex-col gap-10">
          <div className="flex items-end justify-between gap-6">
            <h2 id="keep-reading-title" className="font-serif text-[clamp(38px,3.9vw,56px)] font-light leading-[1.05] tracking-[-0.01em] text-ink">
              Keep reading
            </h2>
            <Link href="/journal" className="t-ui whitespace-nowrap text-ink underline decoration-1 underline-offset-4 hover:text-primary">
              All stories
            </Link>
          </div>
          <ul className="grid gap-x-[26px] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((r) => (
              <li key={r.slug}>
                <StoryCard story={r} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
