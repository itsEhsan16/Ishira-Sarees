import Image from "@/components/ui/SmartImage";
import { helpChoosing } from "@/content/shop";
import { PillButton } from "@/components/ui/primitives";

/** Figma 101:1997 — Section / Help Choosing */
export default function HelpChoosing() {
  return (
    <section className="container-x pb-section pt-section" aria-labelledby="help-title">
      <div className="relative grid overflow-hidden rounded-2xl bg-sand/45 md:grid-cols-[minmax(0,560px)_minmax(0,1fr)] md:items-center md:gap-16">
        <div className="relative aspect-[560/380] md:h-[380px] md:aspect-auto">
          <Image src={helpChoosing.image} alt="" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
        </div>
        <div className="relative flex flex-col items-start gap-5 p-6 md:py-14 md:pl-0 md:pr-16 lg:pr-[220px]" data-stagger>
          <p className="t-label text-primary">{helpChoosing.label}</p>
          <h2 id="help-title" className="t-heading-l text-ink">
            {helpChoosing.title}
          </h2>
          <p className="t-body-l max-w-[480px] text-muted">{helpChoosing.body}</p>
          <div className="flex flex-wrap gap-4">
            <PillButton href={helpChoosing.primary.href}>{helpChoosing.primary.label}</PillButton>
            <a
              href={helpChoosing.whatsapp.href}
              target="_blank"
              rel="noreferrer"
              className="t-ui inline-flex items-center rounded-full border border-primary py-4 pl-7 pr-6 text-primary transition-colors duration-300 hover:bg-primary/8"
            >
              {helpChoosing.whatsapp.label}
            </a>
          </div>
        </div>
        <div className="pointer-events-none absolute right-8 top-1/2 hidden aspect-[695/976] w-[150px] -translate-y-1/2 lg:block">
          <Image src="/images/shop/illustration-parrot.png" alt="" fill sizes="150px" className="object-contain" />
        </div>
      </div>
    </section>
  );
}
