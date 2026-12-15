import Image from "@/components/ui/SmartImage";
import { authenticity } from "@/content/weave";

/** Figma 107:2082 — Section / Authenticity: four signs, gold corner ornaments. */
export default function Authenticity() {
  return (
    <section id="authenticity" className="relative overflow-hidden py-section" aria-labelledby="authenticity-title">
      <div className="pointer-events-none absolute left-6 top-6 hidden aspect-square w-[clamp(100px,11.8vw,170px)] md:block">
        <Image src="/images/collections/corner.png" alt="" fill sizes="170px" className="object-contain" />
      </div>
      <div className="pointer-events-none absolute right-6 top-6 hidden aspect-square w-[clamp(100px,11.8vw,170px)] -scale-x-100 md:block">
        <Image src="/images/collections/corner.png" alt="" fill sizes="170px" className="object-contain" />
      </div>

      <div className="container-x relative flex flex-col gap-14">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="t-label text-gold" data-reveal>
            {authenticity.label}
          </p>
          <h2 id="authenticity-title" className="t-heading-l text-ink" data-split="lines">
            {authenticity.title}
          </h2>
        </div>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
          {authenticity.signs.map((s) => (
            <li key={s.n} className="flex flex-col gap-3.5 rounded-[14px] border border-ink/15 px-7 py-8">
              <span className="font-serif text-[36px] font-light leading-none text-gold">{s.n}</span>
              <h3 className="t-title-card text-ink">{s.title}</h3>
              <p className="t-body-m text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
