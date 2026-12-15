import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { occasionCta } from "@/content/collections";
import { ArrowIcon } from "@/components/ui/primitives";

/** Figma 103:2090 — Section / Occasion CTA: tinted fabric photo, gold vines either side. */
export default function OccasionCta() {
  return (
    <section className="relative flex min-h-[480px] items-center justify-center overflow-hidden px-6 py-20 md:h-[560px]" aria-labelledby="occasion-title">
      <Image src={occasionCta.image} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-dark opacity-90 mix-blend-color" />

      <div className="pointer-events-none absolute -left-5 top-10 hidden h-[560px] w-[280px] md:block">
        <Image src="/images/collections/vine-left.png" alt="" fill sizes="280px" className="object-contain" />
      </div>
      <div className="pointer-events-none absolute -top-10 right-[-10px] hidden h-[560px] w-[240px] md:block">
        <Image src="/images/collections/vine-right.png" alt="" fill sizes="240px" className="object-contain" />
      </div>

      <div className="relative flex max-w-[560px] flex-col items-center gap-[22px] text-center text-bg" data-stagger>
        <p className="t-label text-gold">{occasionCta.label}</p>
        <h2 id="occasion-title" className="t-heading-l">
          {occasionCta.title.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h2>
        <p className="t-body-l">{occasionCta.body}</p>
        <Link
          href={occasionCta.cta.href}
          className="t-ui group inline-flex items-center gap-3 rounded-full border border-bg/60 py-4 pl-7 pr-6 transition-colors duration-300 hover:bg-bg/10"
        >
          {occasionCta.cta.label}
          <ArrowIcon tone="bg" className="transition-transform duration-500 ease-(--ease-silk) group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
