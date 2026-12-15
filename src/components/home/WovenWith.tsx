import { Fragment } from "react";
import { materials } from "@/content/home";
import { DiamondIcon } from "@/components/ui/primitives";

/** Figma 77:1636 — Section / Woven With */
export default function WovenWith() {
  return (
    <section className="flex flex-col items-center gap-7 pt-section-sm" aria-label="Every saree">
      <p className="t-label text-muted" data-reveal>
        Every saree
      </p>
      <ul
        className="container-x flex flex-wrap items-center justify-center gap-x-[clamp(18px,3.05vw,44px)] gap-y-4"
        data-stagger
      >
        {materials.map((m, i) => (
          <Fragment key={m}>
            <li className="font-display text-[clamp(24px,2.1vw,30px)] leading-none tracking-[0.01em] text-primary">{m}</li>
            {i < materials.length - 1 && (
              <li aria-hidden data-diamond>
                <DiamondIcon />
              </li>
            )}
          </Fragment>
        ))}
      </ul>
    </section>
  );
}
