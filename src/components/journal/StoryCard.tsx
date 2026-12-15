import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { categoryLabel, type Story } from "@/content/journal";

/** Figma "Post / …" card — used on the Journal grid and in "Keep reading". */
export default function StoryCard({ story: s }: { story: Story }) {
  return (
    <Link href={`/journal/${s.slug}`} className="group flex flex-col gap-3.5">
      <span className="relative block aspect-[436/300] overflow-hidden rounded-xl bg-sand">
        <Image
          src={s.image}
          alt={s.imageAlt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.05]"
        />
      </span>
      <span className="t-label whitespace-pre text-gold">
        {categoryLabel(s.category)}  ·  {s.minutes} min read
      </span>
      <span className="font-serif text-[26px] leading-[1.2] text-ink transition-colors group-hover:text-primary">{s.title}</span>
      <span className="text-[15px] font-light leading-[1.6] text-muted">{s.excerpt}</span>
    </Link>
  );
}
