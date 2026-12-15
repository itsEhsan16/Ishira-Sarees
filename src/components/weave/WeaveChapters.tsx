import Image from "@/components/ui/SmartImage";
import { weaveChapters, weaveQuote, type WeaveChapter } from "@/content/weave";

/**
 * The seven steps as a sideways strip (desktop): the section pins and the
 * chapters move right to left as you scroll — see [data-hscroll] in PageMotion.
 * Without the pin (no JS, reduced motion) it is a native sideways scroll with
 * snap; on phones the steps stack. The pull quote follows the strip.
 */
export default function WeaveChapters() {
  const total = weaveChapters.length;
  return (
    <>
      <section
        data-hscroll
        className="pt-section md:flex md:h-svh md:overflow-x-clip md:flex-col md:justify-center md:pt-[72px]"
        aria-labelledby="steps-title"
      >
        <div className="container-x flex items-end justify-between gap-6 pb-8 md:pb-[clamp(20px,3svh,36px)]">
          <h2 id="steps-title" className="t-label text-gold">
            {total} steps, from silk to saree
          </h2>
          <div className="hidden items-center gap-4 md:flex" aria-hidden>
            <span className="t-label text-muted" data-hscroll-count>
              Step 1 of {total}
            </span>
            <span className="relative h-px w-[clamp(100px,12vw,180px)] bg-ink/15">
              <span
                className="absolute inset-0 origin-left bg-gold"
                style={{ transform: `scaleX(${1 / total})` }}
                data-hscroll-bar
              />
            </span>
          </div>
        </div>

        <ol
          data-hscroll-track
          className="container-x relative flex flex-col gap-14 md:snap-x md:snap-mandatory md:flex-row md:gap-[clamp(32px,4vw,64px)] md:overflow-x-auto md:[scrollbar-width:none]"
        >
          {weaveChapters.map((c) => (
            <Chapter key={c.title} chapter={c} total={total} />
          ))}
        </ol>
      </section>

      <div className="container-x pt-section">
        <PullQuote />
      </div>
    </>
  );
}

function Chapter({ chapter: c, total }: { chapter: WeaveChapter; total: number }) {
  return (
    <li
      className="grid shrink-0 gap-6 md:w-[min(1100px,82vw)] md:snap-start md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center md:gap-[clamp(32px,4vw,64px)]"
      aria-labelledby={`ch-${c.numeral}`}
    >
      <div
        className="relative overflow-hidden rounded-[14px] md:aspect-auto! md:h-[min(60svh,560px)]"
        style={{ aspectRatio: `${c.image.w} / ${c.image.h}` }}
      >
        <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>

      <div className="flex max-w-[400px] flex-col items-start gap-4">
        <div className="relative h-[clamp(44px,4vw,56px)]" style={{ aspectRatio: `${c.icon.w} / ${c.icon.h}` }}>
          <Image src={c.icon.src} alt="" fill sizes="70px" className="object-contain" />
        </div>
        <p className="t-label text-gold">
          {c.numeral} <span className="text-muted">/ {total}</span>
        </p>
        <h3 id={`ch-${c.numeral}`} className="font-serif text-[clamp(26px,2.2vw,34px)] leading-[1.1] tracking-[-0.01em] text-ink">
          {c.title}
        </h3>
        <div className="h-px w-12 bg-gold" />
        <p className="t-body-m text-muted">{c.body}</p>
        {c.inset && (
          <div className="relative aspect-square w-[clamp(110px,10vw,150px)] overflow-hidden rounded-xl">
            <Image src={c.inset} alt="" fill sizes="150px" className="object-cover" />
          </div>
        )}
      </div>
    </li>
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
