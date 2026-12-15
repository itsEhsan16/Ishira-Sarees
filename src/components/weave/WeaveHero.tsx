import Image from "@/components/ui/SmartImage";
import { weaveHero } from "@/content/weave";
import { MaskIcon } from "@/components/ui/primitives";

/** Figma 107:1977 — Section / Hero: tinted silk photo, gold vines, centred title. */
export default function WeaveHero() {
  return (
    <section
      className="relative flex min-h-[520px] items-center justify-center overflow-hidden px-6 py-20 md:h-[clamp(480px,min(52vw,calc(100svh-72px)),760px)]"
      aria-labelledby="weave-page-title"
    >
      <Image src={weaveHero.image} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-dark opacity-90 mix-blend-color" />

      <div className="pointer-events-none absolute -left-8 top-[11%] hidden h-[92%] w-[26%] max-w-[380px] md:block">
        <Image src="/images/collections/vine-left.png" alt="" fill sizes="380px" className="object-contain object-left-top" />
      </div>
      <div className="pointer-events-none absolute -right-8 -top-8 hidden h-[85%] w-[21%] max-w-[300px] md:block">
        <Image src="/images/collections/vine-right.png" alt="" fill sizes="300px" className="object-contain object-right-top" />
      </div>

      <div className="relative flex flex-col items-center gap-6 text-center text-bg">
        <p className="t-label text-gold">{weaveHero.label}</p>
        <h1 id="weave-page-title" className="font-display text-[clamp(52px,5.4vw,78px)] leading-none tracking-[0.01em]" data-split="lines">
          {weaveHero.title.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h1>
        <p className="font-serif text-[clamp(22px,2vw,28px)] italic leading-[1.15] text-bg/85">{weaveHero.tagline}</p>
        <a href="#weave-intro" className="t-ui mt-6 inline-flex items-center gap-2.5 text-bg/70 transition-colors hover:text-bg">
          {weaveHero.scroll}
          <MaskIcon src="/images/weave/down.svg" size={16} className="animate-bounce" />
        </a>
      </div>
    </section>
  );
}
