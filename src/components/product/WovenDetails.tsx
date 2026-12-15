import Image from "@/components/ui/SmartImage";
import type { ProductDetail } from "@/content/product";

/** Figma 105:2020 — Section / Woven Details */
export default function WovenDetails({ items }: { items: ProductDetail["woven"] }) {
  return (
    <section className="mt-section bg-sand/45 py-section" aria-labelledby="woven-title">
      <div className="container-x flex flex-col gap-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start gap-3.5">
            <div className="relative aspect-[996/795] w-[90px]">
              <Image src="/images/product/illustration-folded-saree.png" alt="" fill sizes="90px" className="object-contain" />
            </div>
            <p className="t-label text-gold">Woven details</p>
            <h2 id="woven-title" className="t-heading-l text-ink">
              Details
            </h2>
          </div>
          <p className="t-body-m max-w-[380px] text-muted">
            Every saree comes with a card listing these details.
          </p>
        </div>

        <dl className="t-ui grid md:grid-cols-2 md:gap-x-16">
          {items.map((d) => (
            <div key={d.label} className="flex justify-between gap-6 border-t border-ink/15 py-[18px]">
              <dt className="text-muted">{d.label}</dt>
              <dd className="text-right text-ink">{d.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
