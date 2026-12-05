import { ParallaxImage } from "@/components/ui/primitives";

/** Wide image under a page header (same frame as the Journal article hero). */
export default function PageHero({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    <div className="container-x pb-20">
      <ParallaxImage src={src} alt={alt} priority sizes="(min-width: 1440px) 1360px, 100vw" amount={6} className="aspect-[4/3] rounded-2xl sm:aspect-[1360/600]" />
    </div>
  );
}
