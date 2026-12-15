"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { CollectionFeatureData } from "@/content/collections";
import { formatAED } from "@/lib/format";
import { ArrowLink, PillButton } from "@/components/ui/primitives";

type Feature = CollectionFeatureData;

const INTERVAL = 4000;

/**
 * Figma 103:1955 / 103:1990 / 103:2025 — Section / Feature.
 * The large photo shows one of the collection's sarees; it moves to the next
 * one every few seconds (paused on hover, off for reduced motion), and the
 * matching small picture is highlighted. Pick a small picture to show it.
 * The block is sized to the screen height so it fits on laptop screens.
 * `flip` puts the photo on the right (Soft Silk).
 */
export default function CollectionFeature({ feature: f, flip = false }: { feature: Feature; flip?: boolean }) {
  const items = f.products;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = items[active];

  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setActive((i) => (i + 1) % items.length), INTERVAL);
    return () => window.clearTimeout(t);
  }, [active, paused, items.length]);

  return (
    <section id={f.anchor} className="container-x scroll-mt-24 pt-section" aria-labelledby={`${f.anchor}-title`}>
      <div
        className={`grid gap-8 md:items-center md:gap-[clamp(32px,5vw,80px)] ${
          flip ? "md:grid-cols-[minmax(0,520fr)_minmax(0,640fr)]" : "md:grid-cols-[minmax(0,640fr)_minmax(0,520fr)]"
        }`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Large photo of the selected saree */}
        <Link
          href={`/products/${current.slug}`}
          data-clip
          className={`group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-sand md:aspect-auto md:h-[clamp(440px,calc(100svh-150px),680px)] ${
            flip ? "md:order-2" : ""
          }`}
          aria-label={`${current.name}, ${formatAED(current.priceAed)}`}
        >
          {items.map((p, i) => (
            <Image
              key={p.slug}
              src={p.image}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className={`object-cover transition-[opacity,scale] duration-[1.1s] ease-(--ease-silk) group-hover:scale-[1.03] ${
                i === active ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
          <span className="absolute bottom-4 left-4 flex flex-col gap-0.5 rounded-xl bg-bg/90 px-4 py-3 leading-[1.2] backdrop-blur-sm">
            <span className="font-serif text-[19px] text-ink">{current.name}</span>
            <span className="text-[12px] tracking-[0.01em] text-muted">{formatAED(current.priceAed)}</span>
          </span>
        </Link>

        <div className="flex max-w-[520px] flex-col items-start gap-3.5" data-stagger>
          <div
            className="relative h-[clamp(48px,4.5vw,64px)] [@media(max-height:760px)]:hidden"
            style={{ aspectRatio: `${f.motif.w} / ${f.motif.h}` }}
          >
            <Image src={f.motif.src} alt="" fill sizes="80px" className="object-contain" />
          </div>
          <p className="t-label text-gold">Collection</p>
          <h2 id={`${f.anchor}-title`} className="font-display text-[clamp(40px,3.6vw,54px)] leading-none tracking-[0.01em] text-ink">
            <Link href={f.page} className="transition-colors hover:text-primary">
              {f.title}
            </Link>
          </h2>
          <p className="font-serif text-[clamp(20px,1.7vw,24px)] italic leading-[1.15] text-primary">{f.tagline}</p>
          <p className="t-body-m text-muted">{f.body}</p>

          <dl className="t-ui w-full">
            {f.specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-4 border-t border-ink/15 py-2.5">
                <dt className="text-muted">{s.label}</dt>
                <dd className="text-right text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="grid w-full grid-cols-3 gap-3 pt-1" aria-label={`${f.title} sarees`}>
            {items.map((p, i) => {
              const on = i === active;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    aria-pressed={on}
                    aria-label={`Show ${p.name}`}
                    className="group flex w-full flex-col gap-1.5 text-left"
                  >
                    <span
                      className={`relative block aspect-square w-full overflow-hidden rounded-lg bg-sand outline-offset-2 transition-[outline-color] duration-300 ${
                        on ? "outline-[1.5px] outline-primary outline" : "outline outline-[1.5px] outline-transparent group-hover:outline-ink/30"
                      }`}
                    >
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 150px, 30vw"
                        className={`object-cover transition-opacity duration-300 ${on ? "opacity-100" : "opacity-70 group-hover:opacity-100"}`}
                      />
                    </span>
                    <span className={`text-[13px] leading-[1.2] tracking-[0.01em] ${on ? "text-ink" : "text-muted"}`}>{p.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <PillButton href={f.page}>
              {f.shopLabel} · {f.count}
            </PillButton>
            <ArrowLink href={f.href}>Filter in Shop</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}
