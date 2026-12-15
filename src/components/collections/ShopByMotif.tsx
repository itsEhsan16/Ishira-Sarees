import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { buttis } from "@/content/collections";

/** Figma 103:2060 — Section / Shop by Motif */
export default function ShopByMotif() {
  return (
    <section className="relative mt-section overflow-hidden bg-sand/45 py-section" aria-labelledby="motif-title">
      {/* gold corner ornaments (the right one is the left one mirrored, as in Figma) */}
      <div className="pointer-events-none absolute left-6 top-6 hidden aspect-square w-[clamp(100px,12.5vw,180px)] md:block">
        <Image src="/images/collections/corner.png" alt="" fill sizes="180px" className="object-contain" />
      </div>
      <div className="pointer-events-none absolute right-6 top-6 hidden aspect-square w-[clamp(100px,12.5vw,180px)] -scale-x-100 md:block">
        <Image src="/images/collections/corner.png" alt="" fill sizes="180px" className="object-contain" />
      </div>

      <div className="container-x relative flex flex-col items-center gap-12">
        <div className="flex max-w-[560px] flex-col items-center gap-4 text-center">
          <p className="t-label text-gold" data-reveal>
            {buttis.label}
          </p>
          <h2 id="motif-title" className="t-heading-l text-ink" data-split="lines">
            {buttis.title}
          </h2>
          <p className="t-body-l text-muted" data-reveal>
            {buttis.body}
          </p>
        </div>

        <ul className="grid w-full max-w-[1296px] grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6" data-stagger>
          {buttis.items.map((b) => (
            <li key={b.name}>
              <Link
                href={`/shop?motif=${encodeURIComponent(b.motif)}`}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span className="relative block aspect-square w-full overflow-hidden rounded-[4px]">
                  <Image
                    src={b.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 196px, (min-width: 640px) 30vw, 45vw"
                    className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.06]"
                  />
                </span>
                <span className="font-serif text-[22px] leading-[1.2] text-ink">{b.name}</span>
                <span className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">{b.meaning}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
