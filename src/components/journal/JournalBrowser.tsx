"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useState } from "react";
import {
  featuredStory as featured,
  formatStoryDate,
  journalCategories,
  journalIntro,
  stories,
  STORIES_PAGE,
  type Story,
} from "@/content/journal";
import { ArrowLink } from "@/components/ui/primitives";
import ZariBorder from "@/components/home/ZariBorder";
import StoryCard from "./StoryCard";

type CategoryId = (typeof journalCategories)[number]["id"];

/**
 * Figma 109:1981 / 121:2217 / 109:1993 / 109:2005 — Header, Border Zari,
 * Featured and Grid. The category tabs filter both the featured story and the grid.
 */
export default function JournalBrowser() {
  const [category, setCategory] = useState<CategoryId>("all");
  const [visible, setVisible] = useState(STORIES_PAGE);

  const matches = (s: Story) => category === "all" || s.category === category;
  const showFeatured = matches(featured);
  const list = stories.filter(matches);
  const shown = list.slice(0, visible);

  return (
    <>
      {/* Header: breadcrumb, title, intro, category tabs */}
      <section className="container-x flex flex-col gap-5 pb-10 pt-section" aria-labelledby="journal-title">
        <nav aria-label="Breadcrumb" className="t-label text-muted">
          <ol className="flex gap-3">
            {journalIntro.breadcrumb.map((c, i) => (
              <li key={c.href} className="flex gap-3">
                {i > 0 && <span aria-hidden>/</span>}
                {i === journalIntro.breadcrumb.length - 1 ? (
                  <span aria-current="page">{c.label}</span>
                ) : (
                  <Link href={c.href} className="link-u">
                    {c.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-end gap-6">
            <h1 id="journal-title" className="t-display-xl text-ink" data-split="lines">
              {journalIntro.title}
            </h1>
            <div className="relative hidden aspect-[773/993] w-[clamp(70px,7vw,100px)] shrink-0 sm:block">
              <Image src="/images/journal/jasmine.png" alt="" fill sizes="100px" className="object-contain" />
            </div>
          </div>
          <p className="t-body-l max-w-[420px] text-muted" data-reveal>
            {journalIntro.body}
          </p>
        </div>

        <ul className="-mx-5 flex gap-7 overflow-x-auto px-5 pt-6 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
          {journalCategories.map((c) => {
            const on = category === c.id;
            return (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setCategory(c.id);
                    setVisible(STORIES_PAGE);
                  }}
                  className={`font-serif text-[22px] leading-[1.2] transition-colors duration-300 ${
                    on ? "text-ink underline decoration-1 underline-offset-[6px]" : "text-muted hover:text-ink"
                  }`}
                >
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <ZariBorder variant="zari-footer" />

      {/* Featured story */}
      {showFeatured && (
        <section className="container-x pb-section pt-6" aria-labelledby="featured-title">
          <div className="grid gap-10 md:grid-cols-[minmax(0,820fr)_minmax(0,460fr)] md:items-center md:gap-[clamp(40px,5vw,72px)]">
            <Link
              href={`/journal/${featured.slug}`}
              data-clip
              className="group relative block aspect-[820/560] overflow-hidden rounded-2xl"
              tabIndex={-1}
              aria-hidden
            >
              <Image
                src={featured.image}
                alt=""
                fill
                sizes="(min-width: 768px) 57vw, 100vw"
                className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.04]"
              />
            </Link>

            <div className="flex flex-col items-start gap-[22px]" data-stagger>
              <div className="relative h-[100px] w-[80px]">
                <Image src="/images/shop/illustration-parrot.png" alt="" fill sizes="80px" className="object-contain" />
              </div>
              <p className="t-label whitespace-pre text-gold">Featured  ·  Guide</p>
              <h2 id="featured-title" className="font-serif text-[clamp(38px,3.9vw,56px)] font-light leading-[1.05] tracking-[-0.01em] text-ink">
                <Link href={`/journal/${featured.slug}`} className="hover:text-primary">
                  {featured.title}
                </Link>
              </h2>
              <p className="t-body-l text-muted">{featured.excerpt}</p>
              <p className="whitespace-pre text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
                {featured.minutes} min read  ·  <time dateTime={featured.date}>{formatStoryDate(featured.date)}</time>
              </p>
              <ArrowLink href={`/journal/${featured.slug}`}>Read</ArrowLink>
            </div>
          </div>
        </section>
      )}

      {/* Story grid */}
      <section className={`container-x flex flex-col items-center gap-[72px] pb-section ${showFeatured ? "" : "pt-section"}`} aria-label="Stories">
        {shown.length > 0 ? (
          <ul className="grid w-full gap-x-[26px] gap-y-[72px] sm:grid-cols-2 lg:grid-cols-3" data-stagger>
            {shown.map((s) => (
              <li key={s.slug}>
                <StoryCard story={s} />
              </li>
            ))}
          </ul>
        ) : (
          !showFeatured && <p className="t-body-l text-muted">No stories here yet.</p>
        )}

        <div className="relative h-[56px] w-[300px]" aria-hidden>
          <Image src="/images/shop/illustration-divider.png" alt="" fill sizes="300px" className="object-contain" />
        </div>

        {list.length > visible && (
          <button
            type="button"
            onClick={() => setVisible((v) => v + STORIES_PAGE)}
            className="t-ui rounded-full border border-primary py-4 pl-8 pr-7 text-primary transition-colors duration-300 hover:bg-primary/8"
          >
            More stories
          </button>
        )}
      </section>
    </>
  );
}
