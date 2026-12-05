"use client";

import { useId, useState } from "react";

/** Question / answer list, styled like the product page accordions. */
export default function Accordion({ items, first = -1 }: { items: { q: string; a: string }[]; first?: number }) {
  const uid = useId();
  const [open, setOpen] = useState(first);
  return (
    <div className="w-full border-b border-ink/15">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="border-t border-ink/15">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${i}`}
                id={`${uid}-btn-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full items-center justify-between gap-6 py-[18px] text-left font-serif text-[20px] leading-[1.2] text-ink hover:text-primary"
              >
                {it.q}
                <span aria-hidden className="text-[22px]">
                  {isOpen ? "–" : "+"}
                </span>
              </button>
            </h3>
            <div
              id={`${uid}-${i}`}
              role="region"
              aria-labelledby={`${uid}-btn-${i}`}
              className={`grid transition-[grid-template-rows] duration-500 ease-(--ease-silk) ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <p className="t-body-m max-w-[640px] pb-[18px] text-muted">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
