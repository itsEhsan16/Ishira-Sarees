import Image from "next/image";
import { weave } from "@/content/home";
import ZariBorder from "./ZariBorder";
import WeaveSlides from "./WeaveSlides";

/**
 * Section / The Weave — intro, then the four steps as a self-playing
 * slideshow (square image left, text right).
 */
export default function TheWeave() {
  return (
    <section
      id="the-weave"
      data-weave
      className="relative mt-section bg-panel pt-section text-bg"
      aria-labelledby="weave-title"
    >
      <div className="container-x">
        {/* Intro */}
        <div className="grid gap-8 md:grid-cols-2 md:items-end md:gap-[clamp(40px,5.5vw,80px)]">
          <div className="flex flex-col items-start gap-6">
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
          </div>
          <div className="flex max-w-[440px] flex-col items-start gap-5">
            <div className="relative size-[96px]">
              <Image src="/images/motif-annam.png" alt="" fill sizes="96px" className="object-contain" />
            </div>
            <p className="t-body-l" data-reveal>
              {weave.body}
            </p>
          </div>
        </div>

        {/* Steps: self-playing slideshow */}
        <WeaveSlides />

        <div className="mt-section-sm flex justify-center">
          <div className="relative size-[112px]">
            <Image src="/images/motif-mango.png" alt="" fill sizes="112px" className="object-contain" />
          </div>
        </div>
      </div>

      <ZariBorder variant="checks" className="mt-section-sm" />
    </section>
  );
}
