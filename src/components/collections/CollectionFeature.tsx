import Image from "next/image";
import Link from "next/link";
import type { collectionFeatures } from "@/content/collections";
import { formatAED } from "@/lib/format";
import { ArrowLink, PillButton } from "@/components/ui/primitives";

type Feature = (typeof collectionFeatures)[number];

/**
 * Figma 103:1955 / 103:1990 / 103:2025 — Section / Feature.
 * Large collection photo on one side, story + specs + three sarees on the other.
 * `flip` puts the photo on the right (Soft Silk).
 */
export default function CollectionFeature({ feature: f, flip = false }: { feature: Feature; flip?: boolean }) {
  return (
    <section id={f.anchor} className="container-x scroll-mt-24 pt-section" aria-labelledby={`${f.anchor}-title`}>
      <div
        className={`grid gap-10 md:items-center md:gap-[clamp(40px,6.67vw,96px)] ${
          flip ? "md:grid-cols-[minmax(0,520fr)_minmax(0,720fr)]" : "md:grid-cols-[minmax(0,720fr)_minmax(0,520fr)]"
        }`}
      >
        <div data-clip className={`relative aspect-[720/880] overflow-hidden rounded-2xl ${flip ? "md:order-2" : ""}`}>
          <Image src={f.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>

        <div className="flex max-w-[520px] flex-col items-start gap-[22px]" data-stagger>
          <div className="relative h-[96px]" style={{ aspectRatio: `${f.motif.w} / ${f.motif.h}` }}>
            <Image src={f.motif.src} alt="" fill sizes="120px" className="object-contain" />
          </div>
          <p className="t-label text-gold">
            Collection
          </p>
          <h2 id={`${f.anchor}-title`} className="font-display text-[clamp(44px,4.3vw,62px)] leading-none tracking-[0.01em] text-ink">
            <Link href={f.page} className="transition-colors hover:text-primary">
              {f.title}
            </Link>
          </h2>
          <p className="font-serif text-[clamp(22px,1.95vw,28px)] italic leading-[1.15] text-primary">{f.tagline}</p>
          <p className="t-body-l text-muted">{f.body}</p>

          <dl className="t-ui w-full">
            {f.specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-4 border-t border-ink/15 py-3">
                <dt className="text-muted">{s.label}</dt>
                <dd className="text-right text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="grid w-full grid-cols-3 gap-4 pt-2">
            {f.products.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group flex flex-col gap-2">
                  <span className="relative block aspect-[162/200] overflow-hidden rounded-lg bg-sand">
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 162px, 30vw"
                      className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.06]"
                    />
                  </span>
                  <span className="font-serif text-[18px] leading-[1.2] text-ink">{p.name}</span>
                  <span className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">{formatAED(p.priceAed)}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-6">
            <PillButton href={f.page}>
              {f.shopLabel} · {f.count}
            </PillButton>
            <ArrowLink href={f.href}>Filter in Shop</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
