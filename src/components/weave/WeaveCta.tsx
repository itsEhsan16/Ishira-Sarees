import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { weaveCta } from "@/content/weave";
import { PillButton } from "@/components/ui/primitives";

/** Figma 107:2103 — Section / CTA: sand card, copy left, three sarees right. */
export default function WeaveCta() {
  return (
    <section className="container-x pb-section pt-section" aria-labelledby="weave-cta-title">
      <div className="grid overflow-hidden rounded-2xl bg-sand/45 lg:grid-cols-[minmax(0,1fr)_minmax(0,720px)]">
        <div className="flex flex-col items-start gap-[22px] p-8 md:p-16" data-stagger>
          <p className="t-label text-gold">{weaveCta.label}</p>
          <h2 id="weave-cta-title" className="t-heading-l text-ink">
            {weaveCta.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h2>
          <p className="t-body-l max-w-[440px] text-muted">{weaveCta.body}</p>
          <PillButton href={weaveCta.cta.href}>{weaveCta.cta.label}</PillButton>
        </div>
        <ul className="grid grid-cols-3">
          {weaveCta.sarees.map((s) => (
            <li key={s.slug}>
              <Link href={`/products/${s.slug}`} className="group relative block aspect-[240/460] overflow-hidden" aria-label={s.name}>
                <Image
                  src={s.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 240px, 33vw"
                  className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.06]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
