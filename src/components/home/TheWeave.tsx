import Image from "@/components/ui/SmartImage";
import { weave } from "@/content/home";
import ZariBorder from "./ZariBorder";

/*
 * Desktop: one photo fills the section at its own shape (1440×1598 in Figma), and each step's text sits in a
 * patch of empty velvet next to its object. Positions are % of the section; each spot's left edge is its dot.
 * Phones: the steps stack, each with its own cut-out picture above it.
 */
const spots = [
  "lg:left-[36.7%] lg:top-[21.2%] lg:w-[27%]", // silk, left of the cocoon bowl
  "lg:left-[69.9%] lg:top-[39.7%] lg:w-[26%]", // zari, right side under the yarn
  "lg:left-[30.1%] lg:top-[57.9%] lg:w-[27%]", // border, beside the peacock saree
  "lg:left-[66.5%] lg:top-[79.3%] lg:w-[30%]", // loom, beside the loom
];

/**
 * Section / The Weave — "The story of a Kanjivaram": the four things that go
 * into a saree, set around one still-life photo.
 */
export default function TheWeave() {
  return (
    <section
      id="the-weave"
      data-weave
      className="relative mt-section overflow-hidden bg-panel text-bg"
      aria-labelledby="weave-title"
    >
      <div className="relative mx-auto max-w-[1600px] pt-section lg:aspect-[1440/1598] lg:pt-0">
        {/* the photo (desktop) — edges fade into the plum on very wide screens */}
        <div aria-hidden className="absolute inset-0 hidden lg:block">
          <Image
            original
            src={weave.background.src}
            alt=""
            fill
            sizes="(min-width: 1600px) 1600px, 100vw"
            className="object-cover object-bottom [mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)]"
          />
          {/* keeps the title readable where the saree reaches the top-left */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_45%_22%_at_18%_9%,rgba(36,19,41,0.85),transparent)]" />
          {/* zari spools, soft-edged so they sit in the velvet between the silk and the zari */}
          <Image
            original
            src={weave.spools.src}
            width={weave.spools.width}
            height={weave.spools.height}
            alt=""
            sizes="35vw"
            className="absolute left-[37.5%] top-[31.3%] h-auto w-[34.7%]"
          />
        </div>

        <div className="container-x relative lg:static lg:max-w-none lg:p-0">
          {/* Intro */}
          <div className="flex max-w-[460px] flex-col items-start gap-6 [text-shadow:0_1px_14px_rgba(36,19,41,0.95)] lg:absolute lg:left-[5%] lg:top-[4%] lg:w-[27%] xl:w-[32%] lg:max-w-none">
            <p className="t-label text-gold" data-reveal>
              {weave.label}
            </p>
            <h2 id="weave-title" className="t-display-xl" data-split="lines">
              {weave.title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="t-body-l lg:max-xl:text-[16px]" data-reveal>
              {weave.body}
            </p>
            <span aria-hidden className="h-px w-24 bg-gold/70" />
          </div>

          {/* Steps */}
          <ol className="mt-14 flex flex-col gap-16 lg:mt-0 lg:contents">
            {weave.chapters.map((c, i) => (
              <li key={c.title} className="flex flex-col gap-6 lg:contents">
                <Image
                  src={c.image.src}
                  width={c.image.width}
                  height={c.image.height}
                  alt={c.image.alt}
                  sizes="100vw"
                  className="h-auto w-full lg:hidden"
                />
                <div
                  className={`relative max-w-[340px] pl-7 lg:pl-9 [text-shadow:0_1px_12px_rgba(36,19,41,0.9)] lg:absolute lg:max-w-none ${spots[i]}`}
                  data-reveal
                >
                  {c.note && <p className="t-label mb-2 text-gold">{c.note}</p>}
                  <h3 className="t-heading-l relative lg:text-[clamp(36px,4vw,64px)]">
                    {/* gold dot before each title */}
                    <span
                      aria-hidden
                      className="absolute -left-7 top-1/2 size-2.5 -translate-x-1/2 lg:-left-9 lg:size-3 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_0_4px_rgba(184,147,42,0.25)]"
                    />
                    {c.title}
                  </h3>
                  <span
                    aria-hidden
                    className="mt-4 block h-px w-full max-w-[260px] bg-gold/50 lg:mt-5 lg:max-w-[82%]"
                  />
                  <p className="t-body-m mt-4 text-bg/90 lg:mt-5 lg:text-[clamp(14px,1.3vw,21px)] lg:leading-[1.6]">
                    {c.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <ZariBorder variant="checks" className="mt-section-sm lg:mt-0" />
    </section>
  );
}
