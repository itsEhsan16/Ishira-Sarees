import Image from "@/components/ui/SmartImage";
import { promises } from "@/content/home";

/** Under the hero: four short promises in a row, split by thin rules (2 × 2 on phones). */
export default function Promises() {
  return (
    <section className="container-x pt-section-sm" aria-label="Why buy from Ishira">
      <ul className="grid grid-cols-2 gap-y-7 border-b border-gold/25 pb-7 lg:grid-cols-[repeat(4,auto)] lg:justify-between lg:pb-8" data-stagger>
        {promises.map((p, i) => (
          <li
            key={p.title}
            className={`flex flex-col items-center gap-2.5 px-3 text-center sm:flex-row sm:gap-5 sm:text-left sm:px-6 lg:gap-3.5 lg:px-4 xl:px-5 ${i % 2 ? "border-l border-gold/25" : ""} ${
              i === 2 ? "lg:border-l" : ""
            } ${i === 0 ? "lg:pl-1" : ""} ${i === 3 ? "lg:pr-1" : ""}`}
          >
            <Image src={p.icon.src} alt="" width={p.icon.w} height={p.icon.h} sizes="64px" className="h-11 w-auto max-w-14 shrink-0 object-contain sm:h-14 sm:max-w-16 lg:h-11 lg:max-w-12" />
            <div className="min-w-0">
              <h2 className="t-ui text-[16px] text-ink sm:text-[17px]">{p.title}</h2>
              <p className="mt-1 text-[13px] font-light leading-snug text-muted sm:text-[14px] lg:text-[13px] min-[1400px]:whitespace-nowrap">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
