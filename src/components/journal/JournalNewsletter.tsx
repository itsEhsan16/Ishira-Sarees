import Image from "@/components/ui/SmartImage";
import { journalNewsletter as n } from "@/content/journal";
import NewsletterForm from "@/components/ui/NewsletterForm";

/** Figma 109:2040 — Section / Newsletter: tinted fabric photo, gold vines either side. */
export default function JournalNewsletter() {
  return (
    <section
      className="relative flex min-h-[460px] items-center justify-center overflow-hidden px-6 py-20 md:h-[520px]"
      aria-labelledby="journal-newsletter-title"
    >
      <Image src={n.image} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-dark opacity-90 mix-blend-color" />

      <div className="pointer-events-none absolute -left-5 top-10 hidden h-[520px] w-[260px] md:block">
        <Image src="/images/collections/vine-left.png" alt="" fill sizes="260px" className="object-contain" />
      </div>
      <div className="pointer-events-none absolute -top-[30px] right-[-10px] hidden h-[530px] w-[230px] md:block">
        <Image src="/images/collections/vine-right.png" alt="" fill sizes="230px" className="object-contain" />
      </div>

      <div className="relative flex flex-col items-center gap-5 text-center text-bg" data-stagger>
        <p className="t-label text-gold">{n.label}</p>
        <h2 id="journal-newsletter-title" className="t-heading-l">
          {n.title}
        </h2>
        <p className="t-body-l max-w-[480px] text-bg/80">{n.body}</p>
        <NewsletterForm placeholder={n.placeholder} submit="text" />
      </div>
    </section>
  );
}
