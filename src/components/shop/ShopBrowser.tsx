"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  facets,
  PAGE_SIZE,
  priceBand,
  shopIntro,
  sortOptions,
  type FacetId,
  type ShopProduct,
  type SortId,
} from "@/content/shop";
import ProductCard from "@/components/ui/ProductCard";
import { MaskIcon } from "@/components/ui/primitives";
import ZariBorder from "@/components/home/ZariBorder";
import FilterMenu from "./FilterMenu";
import { useStore } from "@/components/store/StoreProvider";

type Selected = Record<FacetId, string[]>;
const NONE: Selected = { colour: [], motif: [], price: [], occasion: [], weave: [] };
const FACET_IDS = Object.keys(facets) as FacetId[];

const valueOf = (p: ShopProduct, f: FacetId): string[] =>
  f === "price" ? [priceBand(p.priceAed)] : f === "occasion" ? p.occasion : [p[f]];

/**
 * Figma 101:1777 — Section / Header, Border Zari, Filters and Grid.
 * Category tabs, filter menus, active-filter chips, sort and "Load more" all
 * work on the live catalogue from the store.
 */
export default function ShopBrowser() {
  const { products: catalogue, categories: cats } = useStore();
  const categories = useMemo(() => [{ id: "all", label: "All sarees" }, ...cats.map((c) => ({ id: c.id, label: c.label }))], [cats]);
  const [category, setCategory] = useState<string>("all");
  const [selected, setSelected] = useState<Selected>(NONE);
  const [sort, setSort] = useState<SortId>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Deep links from other pages, e.g. /shop?category=bridal or /shop?motif=Peacock
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    /* eslint-disable react-hooks/set-state-in-effect -- read the URL once after mount */
    if (cat && cats.some((c) => c.id === cat)) setCategory(cat);
    const fromUrl = { ...NONE };
    let any = false;
    for (const f of FACET_IDS) {
      const vals = params.getAll(f).filter((v) => (facets[f].options as readonly string[]).includes(v));
      if (vals.length) {
        fromUrl[f] = vals;
        any = true;
      }
    }
    if (any) setSelected(fromUrl);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [cats]);

  const results = useMemo(() => {
    const list = catalogue.filter(
      (p) =>
        (category === "all" || p.categories.includes(category)) &&
        FACET_IDS.every((f) => selected[f].length === 0 || valueOf(p, f).some((v) => selected[f].includes(v))),
    );
    const by: Record<SortId, (a: ShopProduct, b: ShopProduct) => number> = {
      featured: (a, b) => a.rank - b.rank,
      "price-asc": (a, b) => a.priceAed - b.priceAed,
      "price-desc": (a, b) => b.priceAed - a.priceAed,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    // sold-out sarees stay visible, after the ones you can buy
    return [...list].sort((a, b) => Number(a.stock < 1) - Number(b.stock < 1) || by[sort](a, b));
  }, [catalogue, category, selected, sort]);

  // Any change to what's being browsed starts the list from the top again.
  const resetPage = () => setVisible(PAGE_SIZE);

  const toggle = (f: FacetId, v: string) => {
    setSelected((s) => ({ ...s, [f]: s[f].includes(v) ? s[f].filter((x) => x !== v) : [...s[f], v] }));
    resetPage();
  };
  const clearAll = () => {
    setSelected(NONE);
    resetPage();
  };

  const chips = FACET_IDS.flatMap((f) => selected[f].map((v) => ({ f, v })));
  const shown = results.slice(0, visible);
  const sortLabel = sortOptions.find((o) => o.id === sort)!.label;

  return (
    <>
      {/* Header: breadcrumb, title, intro, category tabs */}
      <section className="container-x flex flex-col gap-5 pb-10 pt-section" aria-labelledby="shop-title">
        <nav aria-label="Breadcrumb" className="t-label text-muted">
          <ol className="flex gap-3">
            {shopIntro.breadcrumb.map((c, i) => (
              <li key={c.href} className="flex gap-3">
                {i > 0 && <span aria-hidden>/</span>}
                {i === shopIntro.breadcrumb.length - 1 ? (
                  <span aria-current="page">{c.label}</span>
                ) : (
                  <Link href={c.href} className="link-u">
                    {c.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex items-end gap-6">
            <h1 id="shop-title" className="t-display-xl text-ink" data-split="lines">
              {shopIntro.title}
            </h1>
            <div className="relative hidden aspect-[965/762] w-[clamp(90px,9vw,130px)] shrink-0 sm:block">
              <Image src="/images/shop/illustration-elephant.png" alt="" fill sizes="130px" className="object-contain" />
            </div>
          </div>
          <p className="t-body-l max-w-[440px] text-muted" data-reveal>
            {shopIntro.body}
          </p>
        </div>

        <ul className="-mx-5 flex gap-7 overflow-x-auto px-5 pt-6 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => {
            const on = category === c.id;
            return (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setCategory(c.id);
                    resetPage();
                  }}
                  className={`font-serif text-[22px] leading-[1.2] transition-colors duration-300 ${
                    on ? "text-ink underline underline-offset-[6px] decoration-1" : "text-muted hover:text-ink"
                  }`}
                >
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <ZariBorder variant="zari-footer" />

      {/* Filters */}
      <section className="container-x" aria-label="Filter and sort">
        <div className="flex flex-col gap-4 border-b border-ink/15 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="t-label mr-1 text-muted">Filter</p>
            {FACET_IDS.map((f) => (
              <FilterMenu
                key={f}
                label={facets[f].label}
                options={facets[f].options.map((o) => ({ id: o, label: o }))}
                selected={selected[f]}
                onToggle={(v) => toggle(f, v)}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-6 md:justify-end">
            <p className="t-ui text-muted" aria-live="polite">
              {results.length} {results.length === 1 ? "saree" : "sarees"}
            </p>
            <FilterMenu
              label={`Sort: ${sortLabel}`}
              options={sortOptions}
              selected={[sort]}
              multiple={false}
              align="right"
              onToggle={(id) => {
                setSort(id as SortId);
                resetPage();
              }}
            />
          </div>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 pb-2 pt-4">
            {chips.map(({ f, v }) => (
              <button
                key={`${f}-${v}`}
                type="button"
                onClick={() => toggle(f, v)}
                aria-label={`Remove filter ${facets[f].label}: ${v}`}
                className="flex items-center gap-2 rounded-full bg-sand/60 py-[7px] pl-3.5 pr-3 text-[13px] leading-[1.2] tracking-[0.01em] text-ink transition-colors hover:bg-sand"
              >
                {facets[f].label}: {v}
                <MaskIcon src="/icons/close.svg" size={10} />
              </button>
            ))}
            <button type="button" onClick={clearAll} className="text-[13px] leading-[1.2] text-ink underline underline-offset-4">
              Clear all
            </button>
          </div>
        )}
      </section>

      {/* Grid */}
      <section className="container-x pt-6" aria-label="Sarees">
        {shown.length > 0 ? (
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-14" data-reveal>
            {shown.map((p, i) => (
              <li key={p.slug}>
                <ProductCard product={p} priority={i < 4} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="t-heading-italic text-dark">No sarees match these filters.</p>
            <button type="button" onClick={clearAll} className="t-ui text-primary underline underline-offset-4">
              Clear all filters
            </button>
          </div>
        )}

        {results.length > 0 && (
          <div className="flex flex-col items-center gap-5 pt-14">
            <div className="relative h-[56px] w-[min(300px,80vw)]">
              <Image src="/images/shop/illustration-divider.png" alt="" fill sizes="300px" className="object-contain" />
            </div>
            <p className="t-ui text-muted">
              Showing {shown.length} of {results.length} sarees
            </p>
            <div className="h-0.5 w-60 overflow-hidden bg-ink/12" aria-hidden>
              <div
                className="h-full bg-primary transition-[width] duration-700 ease-(--ease-silk)"
                style={{ width: `${(shown.length / results.length) * 100}%` }}
              />
            </div>
            {shown.length < results.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="t-ui flex items-center gap-3 rounded-full border border-primary py-4 pl-8 pr-7 text-primary transition-colors duration-300 hover:bg-primary/8"
              >
                Load more
                <MaskIcon src="/icons/chevron.svg" size={12} />
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
