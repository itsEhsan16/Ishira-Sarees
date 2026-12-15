"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { useStore } from "@/components/store/StoreProvider";
import type { CatalogueItem, Category } from "@/lib/data/types";
import { allStories, categoryLabel } from "@/content/journal";
import { search } from "@/content/pages";
import ProductCard from "@/components/ui/ProductCard";
import StoryCard from "@/components/journal/StoryCard";
import { MaskIcon } from "@/components/ui/primitives";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s]/g, " ");

const sareeTextFor = (catalogue: CatalogueItem[], categories: Category[]) =>
  new Map(
    catalogue.map((p) => [
      p.slug,
      norm(
        [
          p.name,
          p.detail,
          p.colour,
          p.motif,
          p.weave,
          p.tag ?? "",
          ...p.occasion,
          ...p.categories.map((c) => categories.find((x) => x.id === c)?.label ?? ""),
        ].join(" "),
      ),
    ]),
  );
const storyText = new Map(allStories.map((s) => [s.slug, norm(`${s.title} ${s.excerpt} ${categoryLabel(s.category)}`)]));

/** Every word typed must appear somewhere in the saree or story. */
const matches = (text: string, words: string[]) => words.every((w) => text.includes(w));

/** Search box + results, kept in the URL as ?q= so results can be shared. */
export default function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [value, setValue] = useState(params.get("q") ?? "");
  const id = useId();
  const { products: catalogue, categories } = useStore();
  const sareeText = useMemo(() => sareeTextFor(catalogue, categories), [catalogue, categories]);

  const q = value.trim();
  const words = useMemo(() => norm(q).split(/\s+/).filter(Boolean), [q]);
  const sarees = words.length ? catalogue.filter((p) => matches(sareeText.get(p.slug)!, words)) : [];
  const stories = words.length ? allStories.filter((s) => matches(storyText.get(s.slug)!, words)) : [];

  const set = (v: string) => {
    setValue(v);
    const next = v.trim();
    router.replace(next ? `${pathname}?q=${encodeURIComponent(next)}` : pathname, { scroll: false });
  };

  const chips = (
    <ul className="flex flex-wrap gap-2.5">
      {search.popular.map((s) => (
        <li key={s}>
          <button
            type="button"
            onClick={() => set(s)}
            className="rounded-full border border-ink/25 px-4 py-2.5 text-[13px] leading-[1.2] tracking-[0.01em] text-ink transition-colors hover:border-ink/60"
          >
            {s}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="container-x pb-14">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative max-w-[760px]">
          <label htmlFor={id} className="sr-only">
            Search sarees and stories
          </label>
          <MaskIcon src="/icons/search.svg" size={20} className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id={id}
            type="search"
            value={value}
            onChange={(e) => set(e.target.value)}
            placeholder={search.placeholder}
            autoFocus
            autoComplete="off"
            className="w-full border-b border-ink/30 bg-transparent py-4 pl-9 font-serif text-[clamp(24px,2.4vw,32px)] leading-[1.2] text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </form>
        {!q && (
          <div className="mt-8 flex flex-col gap-4">
            <p className="t-label text-muted">Popular searches</p>
            {chips}
          </div>
        )}
      </div>

      {q && (
        <div className="container-x flex flex-col gap-section pb-section" aria-live="polite">
          {sarees.length + stories.length === 0 ? (
            <div className="flex flex-col items-start gap-5">
              <p className="t-body-l text-muted">No results for “{q}”. Try one of these:</p>
              {chips}
            </div>
          ) : (
            <>
              {sarees.length > 0 && (
                <section aria-labelledby="search-sarees">
                  <h2 id="search-sarees" className="t-heading-l text-ink">
                    Sarees <span className="t-ui text-muted">· {sarees.length}</span>
                  </h2>
                  <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                    {sarees.map((p) => (
                      <li key={p.slug}>
                        <ProductCard product={p} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {stories.length > 0 && (
                <section aria-labelledby="search-stories">
                  <h2 id="search-stories" className="t-heading-l text-ink">
                    Journal <span className="t-ui text-muted">· {stories.length}</span>
                  </h2>
                  <ul className="mt-10 grid gap-x-[26px] gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                    {stories.map((s) => (
                      <li key={s.slug}>
                        <StoryCard story={s} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
