import { weaveIntro } from "@/content/weave";

/** Figma 107:1989 — Section / Intro: statement left, four numbers right. */
export default function WeaveIntro() {
  return (
    <section id="weave-intro" className="container-x scroll-mt-24 pt-section" aria-label="Introduction">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,760px)_minmax(0,400px)] lg:justify-between lg:gap-16">
        <p className="t-statement text-muted" data-word-fill>
          <span className="text-ink">{weaveIntro.lead}</span>
          <span>{weaveIntro.rest}</span>
        </p>
        <dl data-stagger>
          {weaveIntro.stats.map((s) => (
            <div key={s.label} className="flex items-baseline gap-5 border-t border-ink/15 py-[18px]">
              <dt className="w-[clamp(96px,10vw,150px)] shrink-0 font-serif text-[clamp(34px,3vw,44px)] font-light leading-none text-primary">
                {s.value}
              </dt>
              <dd className="t-ui text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
