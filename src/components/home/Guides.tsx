import Link from "next/link";
import Image from "@/components/ui/SmartImage";
import { guides } from "@/content/home";
import { categoryLabel, getStory, type Story } from "@/content/journal";

/**
 * Section / Care and styling guides — three Journal stories before the Instagram strip.
 * Desktop: one large card on the left (picture on top), two cards stacked on the right
 * (picture on the left). Phones: the three cards stack, picture on top.
 */
export default function Guides() {
  const stories = guides.slugs.map(getStory).filter((s): s is Story => !!s);
  const [lead, ...rest] = stories;
  if (!lead) return null;

  return (
    <section className="container-x flex flex-col items-center pt-section" aria-labelledby="guides-title">
      <p className="t-label text-muted" data-reveal>
        {guides.label}
      </p>
      <h2
        id="guides-title"
        className="mt-4 text-center font-serif text-[clamp(36px,3.6vw,56px)] leading-[1.08] text-ink"
        data-split="lines"
      >
        {guides.title}
      </h2>
      <Link href={guides.link.href} className="t-ui mt-5 text-ink underline decoration-1 underline-offset-[5px] transition-colors hover:text-primary" data-reveal>
        {guides.link.label}
      </Link>

      <ul className="mt-12 grid w-full gap-4 lg:mt-14 lg:grid-cols-2 lg:grid-rows-2">
        <li className="lg:row-span-2" data-reveal>
          <GuideCard story={lead} large />
        </li>
        {rest.map((s) => (
          <li key={s.slug} data-reveal>
            <GuideCard story={s} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function GuideCard({ story, large = false }: { story: Story; large?: boolean }) {
  return (
    <Link
      href={`/journal/${story.slug}`}
      className={`group flex h-full flex-col overflow-hidden rounded-[14px] bg-ivory/70 transition-shadow duration-500 hover:shadow-[0_18px_40px_-20px_rgba(30,6,7,0.35)] ${
        large ? "" : "lg:flex-row"
      }`}
    >
      <div
        className={`relative aspect-[3/2] w-full shrink-0 overflow-hidden ${
          large ? "lg:aspect-auto lg:flex-[1_1_0%] lg:min-h-[420px]" : "lg:aspect-auto lg:w-[40%] lg:min-h-[280px]"
        }`}
      >
        <Image
          src={story.image}
          alt={story.imageAlt}
          fill
          sizes={large ? "(min-width: 1024px) 46vw, 100vw" : "(min-width: 1024px) 19vw, 100vw"}
          className="object-cover transition-transform duration-700 ease-(--ease-silk) group-hover:scale-[1.04]"
        />
      </div>
      <div
        className={`flex flex-col justify-center gap-3 p-7 ${large ? "lg:px-10 lg:py-9" : "lg:flex-1 lg:px-9 lg:py-8"}`}
      >
        <p className="t-label text-muted">{categoryLabel(story.category)}</p>
        <h3
          className={`font-serif leading-[1.15] text-ink ${
            large ? "text-[clamp(28px,2.6vw,40px)]" : "text-[clamp(24px,2vw,30px)]"
          }`}
        >
          {story.title}
        </h3>
        <p className="text-[15px] font-light leading-[1.6] text-muted">{story.excerpt}</p>
      </div>
    </Link>
  );
}
