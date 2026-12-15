"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useMemo, useState } from "react";
import { facets, priceBand } from "@/content/shop";
import { finder } from "@/content/home";
import { useStore } from "@/components/store/StoreProvider";
import { ArrowIcon } from "@/components/ui/primitives";

type Choice = { price: string | null; colour: string | null; motif: string | null };

/**
 * "Find your Kanjivaram": pick a price, colour and motif, see how many sarees
 * match, then open the shop with those filters on (/shop?price=…&colour=…&motif=…).
 */
export default function FindYourSaree() {
  const { products } = useStore();
  const [pick, setPick] = useState<Choice>({ price: null, colour: null, motif: null });
  const toggle = (k: keyof Choice, v: string | null) => setPick((p) => ({ ...p, [k]: p[k] === v ? null : v }));

  const count = useMemo(
    () =>
      products.filter(
        (p) =>
          (!pick.price || priceBand(p.priceAed) === pick.price) &&
          (!pick.colour || p.colour === pick.colour) &&
          (!pick.motif || p.motif === pick.motif),
      ).length,
    [products, pick],
  );

  const href = useMemo(() => {
    const q = new URLSearchParams();
    if (pick.price) q.set("price", pick.price);
    if (pick.colour) q.set("colour", pick.colour);
    if (pick.motif) q.set("motif", pick.motif);
    const s = q.toString();
    return s ? `/shop?${s}` : "/shop";
  }, [pick]);

  return (
    <section className="pt-section" aria-labelledby="finder-title">
      <div className="relative isolate overflow-hidden bg-dark text-bg">
        {/* generated still life: plum velvet, draped saree, jasmine */}
        <Image src={finder.image} alt="" fill sizes="100vw" className="-z-10 object-cover object-[35%_50%] lg:object-center" />
        {/* keeps the text side readable whatever the photo does */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-dark/55 lg:bg-gradient-to-r lg:from-dark/30 lg:via-transparent lg:to-transparent" />

        <div className="container-x grid gap-10 py-[clamp(64px,7vw,112px)] lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:pr-[30vw] xl:gap-16">
          <div className="flex max-w-[420px] flex-col items-start gap-6 lg:pt-6">
            <p className="t-label text-gold" data-reveal>
              {finder.label}
            </p>
            <h2 id="finder-title" className="t-display-xl" data-split="lines">
              {finder.title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="t-body-l" data-reveal>
              {finder.body}
            </p>
          </div>

          <div className="flex flex-col gap-9" data-reveal>
            {/* Price */}
            <fieldset>
              <legend className="t-label mb-4 text-gold">Price</legend>
              <div className="flex flex-wrap gap-2.5">
                <Chip on={!pick.price} onClick={() => setPick((p) => ({ ...p, price: null }))}>
                  Any price
                </Chip>
                {facets.price.options.map((o) => (
                  <Chip key={o} on={pick.price === o} onClick={() => toggle("price", o)}>
                    {o}
                  </Chip>
                ))}
              </div>
            </fieldset>

            {/* Colour */}
            <fieldset>
              <legend className="t-label mb-4 text-gold">
                Colour{pick.colour && <span className="ml-3 normal-case tracking-normal text-bg/80">{pick.colour}</span>}
              </legend>
              <div className="flex flex-wrap gap-3 sm:gap-4 lg:gap-3">
                {finder.colours.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-pressed={pick.colour === c.name}
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => toggle("colour", c.name)}
                    className={`size-11 rounded-full shadow-[inset_0_-6px_12px_rgba(0,0,0,0.35),0_4px_10px_rgba(0,0,0,0.3)] ring-offset-2 ring-offset-dark transition-transform duration-300 hover:scale-110 sm:size-14 lg:size-12 xl:size-[52px] ${
                      pick.colour === c.name ? "scale-110 ring-2 ring-gold" : "ring-1 ring-bg/15"
                    }`}
                    // a silk-like sheen: a soft highlight across the swatch colour
                    style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0.14) 55%, rgba(0,0,0,0.18) 100%), ${c.hex}` }}
                  />
                ))}
              </div>
            </fieldset>

            {/* Motif */}
            <fieldset>
              <legend className="t-label mb-4 text-gold">Motif</legend>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 sm:gap-3.5">
                {finder.motifs.map((m) => {
                  const on = pick.motif === m.facet;
                  return (
                    <button
                      key={m.facet}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle("motif", m.facet)}
                      className="group flex flex-col items-center gap-2.5"
                    >
                      <span
                        className={`relative block aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-lg border transition-[border-color,transform] duration-300 group-hover:-translate-y-1 ${
                          on ? "border-gold shadow-[0_0_0_1px_var(--color-gold),0_10px_24px_rgba(0,0,0,0.35)]" : "border-gold/35"
                        }`}
                        style={m.tint ? { background: m.tint } : undefined}
                      >
                        <Image
                          src={m.image}
                          alt=""
                          fill
                          sizes="120px"
                          className={m.tint ? "object-contain p-3" : "object-cover"}
                        />
                      </span>
                      <span className={`t-ui ${on ? "text-gold" : "text-bg"}`}>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href={href}
                className="t-ui group inline-flex items-center gap-3.5 rounded-full bg-bg py-4 pl-7 pr-6 text-primary transition-colors duration-300 hover:bg-sand"
              >
                {count === products.length ? "View all sarees" : count ? `View ${count} saree${count === 1 ? "" : "s"}` : "View sarees"}
                <ArrowIcon className="transition-transform duration-500 ease-(--ease-silk) group-hover:translate-x-1" />
              </Link>
              <p className="t-ui text-bg/70" aria-live="polite">
                {count ? `${count} of ${products.length} sarees match` : "None match yet. Try another colour or motif."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`t-ui rounded-full border px-5 py-2.5 transition-colors duration-300 ${
        on ? "border-gold bg-gold/25 text-bg" : "border-bg/30 text-bg/85 hover:border-gold/70"
      }`}
    >
      {children}
    </button>
  );
}
