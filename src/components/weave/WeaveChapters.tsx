import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import { QUOTE_AFTER, weaveChapters, weaveQuote, type WeaveChapter } from "@/content/weave";

/** Figma 107:2005 — Section / Chapters: seven alternating chapters with a pull quote after IV. */
export default function WeaveChapters() {
  return (
    <div className="container-x flex flex-col gap-section pt-section">
      {weaveChapters.map((c, i) => (
        <Fragment key={c.title}>
          <Chapter chapter={c} />
          {i + 1 === QUOTE_AFTER && <PullQuote />}
        </Fragment>
      ))}
    </div>
  );
}

function Chapter({ chapter: c }: { chapter: WeaveChapter }) {
  // Column widths follow the Figma image sizes (560–760px) against a 440px text column.
  const cols = c.imageRight ? `minmax(0,440fr) minmax(0,${c.image.w}fr)` : `minmax(0,${c.image.w}fr) minmax(0,440fr)`;
  return (
    <section
      className="grid gap-8 md:grid-cols-(--cols) md:items-center md:gap-[clamp(40px,7.6vw,110px)]"
      style={{ "--cols": cols } as CSSProperties}
      aria-labelledby={`ch-${c.numeral}`}
    >
      <div
        data-clip
        className={`relative overflow-hidden rounded-[14px] ${c.imageRight ? "md:order-2" : ""}`}
        style={{ aspectRatio: `${c.image.w} / ${c.image.h}` }}
      >
        <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
      </div>

      <div className="flex max-w-[440px] flex-col items-start gap-[22px]" data-stagger>
        <div className="relative h-[clamp(72px,7vw,96px)]" style={{ aspectRatio: `${c.icon.w} / ${c.icon.h}` }}>
          <Image src={c.icon.src} alt="" fill sizes="110px" className="object-contain" />
        </div>
        <p className="t-label text-gold">{c.numeral}</p>
        <h2 id={`ch-${c.numeral}`} className="t-heading-l text-ink">
          {c.title}
        </h2>
        <div className="h-px w-16 bg-gold" />
        <p className="t-body-l text-muted">{c.body}</p>
        {c.inset && (
          <div className="relative aspect-square w-[clamp(180px,18vw,260px)] overflow-hidden rounded-xl">
            <Image src={c.inset} alt="" fill sizes="260px" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}

function PullQuote() {
  return (
    <figure className="flex flex-col items-center gap-5 rounded-2xl bg-sand/45 px-6 py-[clamp(56px,6vw,90px)] text-center">
      <div className="relative aspect-[1477/256] w-[min(320px,70vw)]">
        <Image src="/images/shop/illustration-divider.png" alt="" fill sizes="320px" className="object-contain" />
      </div>
      <blockquote className="t-heading-italic text-primary" data-split="lines">
        {weaveQuote.lines.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </blockquote>
      <figcaption className="t-label text-muted">{weaveQuote.source}</figcaption>
    </figure>
  );
}
