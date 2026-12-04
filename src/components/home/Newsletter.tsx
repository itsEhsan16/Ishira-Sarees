import { newsletter } from "@/content/home";
import { ParallaxImage } from "@/components/ui/primitives";
import NewsletterForm from "@/components/ui/NewsletterForm";

/** Figma 77:1773 — Section / Newsletter. */
export default function Newsletter() {
  return (
    <section className="container-x py-section" aria-labelledby="newsletter-title">
      <div data-expand className="overflow-hidden rounded-[24px]">
        <ParallaxImage
          src={newsletter.image}
          alt=""
          sizes="(min-width: 1440px) 1360px, 100vw"
          amount={10}
          className="flex min-h-[460px] items-center justify-center px-6 py-14 md:h-[clamp(400px,31vw,440px)]"
        >
          <div className="absolute inset-0 bg-tint-newsletter opacity-85 mix-blend-color" />
          <div className="relative flex flex-col items-center gap-6 text-center text-bg" data-stagger>
            <p className="t-label text-gold">{newsletter.label}</p>
            <h2 id="newsletter-title" className="font-display text-[clamp(38px,4.2vw,58px)] leading-none tracking-[0.01em]">
              {newsletter.title}
            </h2>
            <p className="t-body-l max-w-[460px]">{newsletter.body}</p>
            <NewsletterForm placeholder={newsletter.placeholder} />
          </div>
        </ParallaxImage>
      </div>
    </section>
  );
}
