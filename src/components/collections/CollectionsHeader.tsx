import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { collectionsIntro, type CollectionFeatureData } from "@/content/collections";

/** Figma 103:1934 — Section / Header: breadcrumb, title, intro and the collection index. */
export default function CollectionsHeader({ collections }: { collections: CollectionFeatureData[] }) {
  return (
    <section className="container-x flex flex-col gap-5 pb-section pt-section" aria-labelledby="collections-title">
      <nav aria-label="Breadcrumb" className="t-label text-muted">
        <ol className="flex gap-3">
          {collectionsIntro.breadcrumb.map((c, i) => (
            <li key={c.href} className="flex gap-3">
              {i > 0 && <span aria-hidden>/</span>}
              {i === collectionsIntro.breadcrumb.length - 1 ? (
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
          <h1 id="collections-title" className="t-display-xl text-ink" data-split="lines">
            {collectionsIntro.title}
          </h1>
          <div className="relative hidden aspect-square w-[clamp(90px,9vw,130px)] shrink-0 sm:block">
            <Image src="/images/collections/peacock-medallion.png" alt="" fill sizes="130px" className="object-contain" />
          </div>
        </div>
        <p className="t-body-l max-w-[460px] text-muted" data-reveal>
          {collectionsIntro.body}
        </p>
      </div>

      {/* Index — jumps to each collection below */}
      <ol className="grid gap-6 pt-10 md:grid-cols-3" data-stagger>
        {collections.map((c) => (
          <li key={c.id}>
            <a href={`#${c.anchor}`} className="group flex items-baseline gap-4 border-t border-ink/15 pt-5">
              <span className="t-label text-gold">{c.number}</span>
              <span className="font-display text-[clamp(32px,2.8vw,40px)] leading-none tracking-[0.01em] text-ink transition-colors group-hover:text-primary">
                {c.title}
              </span>
              <span aria-hidden className="h-px min-w-4 flex-1 origin-left scale-x-0 bg-ink/30 transition-transform duration-700 ease-(--ease-silk) group-hover:scale-x-100" />
              <span className="t-ui whitespace-nowrap text-muted">{c.count} sarees</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
