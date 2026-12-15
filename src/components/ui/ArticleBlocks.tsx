import Image from "@/components/ui/SmartImage";
import { MaskIcon } from "@/components/ui/primitives";
import type { ArticleBlock } from "@/content/articles";

/**
 * Long-form text blocks from the Journal article template (Figma 109:2088):
 * paragraph, heading, pull quote, image and checklist. Used by articles,
 * Silk Care, About, Authenticity and the policy pages.
 */
export default function ArticleBlocks({ blocks, className = "" }: { blocks: ArticleBlock[]; className?: string }) {
  return (
    <div className={`flex flex-col gap-7 ${className}`}>
      {blocks.map((b, i) => (
        <Block key={i} block={b} />
      ))}
    </div>
  );
}

export function Block({ block: b }: { block: ArticleBlock }) {
  switch (b.type) {
    case "p":
      return <p className="t-body-l text-ink/85">{b.text}</p>;
    case "h2":
      return <h2 className="font-serif text-[clamp(30px,2.65vw,38px)] font-light leading-[1.05] tracking-[-0.01em] text-ink">{b.text}</h2>;
    case "quote":
      return (
        <blockquote className="border-l-2 border-gold py-2 pl-7">
          <p className="font-serif text-[clamp(24px,2.1vw,30px)] font-light italic leading-[1.15] tracking-[-0.01em] text-primary">{b.text}</p>
        </blockquote>
      );
    case "image":
      return (
        <figure className="flex flex-col gap-3">
          <div className="relative aspect-[680/440] overflow-hidden rounded-xl">
            <Image src={b.src} alt={b.alt} fill sizes="(min-width: 768px) 680px, 100vw" className="object-cover" />
          </div>
          {b.caption && <figcaption className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">{b.caption}</figcaption>}
        </figure>
      );
    case "checklist":
      return (
        <aside className="relative overflow-hidden rounded-[14px] bg-sand/50 px-8 py-7">
          <p className="t-label text-primary">{b.title}</p>
          <ul className="relative mt-3.5 flex flex-col gap-3.5">
            {b.items.map((item) => (
              <li key={item} className="flex items-center gap-3 text-[15px] font-light leading-[1.6] text-ink">
                <MaskIcon src="/icons/dot.svg" size={6} className="shrink-0 text-gold" />
                {item}
              </li>
            ))}
          </ul>
          <div className="pointer-events-none absolute right-8 top-[54px] hidden aspect-square w-[150px] sm:block">
            <Image src="/images/journal/jasmine.png" alt="" fill sizes="150px" className="object-contain" />
          </div>
        </aside>
      );
  }
}
