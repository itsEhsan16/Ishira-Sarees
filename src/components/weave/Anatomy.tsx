import Image from "@/components/ui/SmartImage";
import { anatomy } from "@/content/weave";

/** Figma 107:2059 — Section / Anatomy: dark panel, saree photo with numbered parts. */
export default function Anatomy() {
  return (
    <section className="mt-section bg-dark py-section text-bg" aria-labelledby="anatomy-title">
      <div className="container-x flex flex-col gap-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <p className="t-label text-gold">{anatomy.label}</p>
            <h2 id="anatomy-title" className="t-heading-l" data-split="lines">
              {anatomy.title}
            </h2>
          </div>
          <p className="t-body-l max-w-[420px] text-bg/80" data-reveal>
            {anatomy.body}
          </p>
        </div>

        <div data-clip className="relative aspect-[2/1] overflow-hidden rounded-[14px]">
          <Image src={anatomy.image} alt="A saree laid out to show its body, border and pallu" fill sizes="(min-width: 1440px) 1360px, 100vw" className="object-cover" />
          {anatomy.parts.map((p) => (
            <span
              key={p.n}
              aria-hidden
              className="t-ui absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bg text-ink shadow-[0_4px_12px_rgba(0,0,0,0.25)] md:size-10"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.n}
            </span>
          ))}
        </div>

        <ol className="grid gap-8 md:grid-cols-3 md:gap-10" data-stagger>
          {anatomy.parts.map((p) => (
            <li key={p.n} className="flex flex-col gap-2.5 border-t border-bg/25 pt-5">
              <h3 className="t-title-card">
                {p.n}
                <span aria-hidden className="px-2">
                  ·
                </span>
                {p.name}
              </h3>
              <p className="t-body-m text-bg/75">{p.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
