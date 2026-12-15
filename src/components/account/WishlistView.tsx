"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useStore } from "@/components/store/StoreProvider";
import ProductCard from "@/components/ui/ProductCard";
import { outlineBtnSm, primaryBtnSm } from "@/components/ui/form";
import { useBag } from "@/components/bag/BagProvider";

/** Saved sarees: kept in this browser, and on the account when signed in. */
export default function WishlistView() {
  const { ready, wishlist, toggleWishlist, add, has } = useBag();
  const { find } = useStore();
  if (!ready) return <div className="min-h-[50vh]" aria-busy="true" />;

  const saved = wishlist.map((s) => find(s)).filter((p): p is NonNullable<typeof p> => !!p);

  if (!saved.length) {
    return (
      <section className="container-x flex flex-col items-center gap-[18px] pb-[140px] pt-16 text-center">
        <div className="relative h-[120px] w-[140px]">
          <Image src="/images/product/illustration-folded-saree.png" alt="" fill sizes="140px" className="object-contain" />
        </div>
        <h2 className="font-display text-[clamp(40px,4vw,56px)] leading-none tracking-[0.01em] text-ink">Nothing saved yet</h2>
        <p className="t-body-l max-w-[520px] text-muted">Tap the heart on any saree to save it here.</p>
        <div className="pt-2.5">
          <Link href="/shop" className={primaryBtnSm}>
            Shop sarees
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-x pb-section" aria-label="Saved sarees">
      <p className="t-ui text-muted">
        {saved.length} {saved.length === 1 ? "saree" : "sarees"} saved
      </p>
      <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {saved.map((p) => {
          const inBag = has(p.slug);
          return (
            <li key={p.slug} className="flex flex-col gap-4">
              <ProductCard product={p} />
              <div className="flex items-center gap-5">
                {p.stock < 1 ? (
                  <span className={`${outlineBtnSm} flex-1 cursor-default opacity-60`}>Sold out</span>
                ) : inBag ? (
                  <Link href="/bag" className={`${outlineBtnSm} flex-1`}>
                    In your bag
                  </Link>
                ) : (
                  <button type="button" onClick={() => add(p.slug, false)} className={`${primaryBtnSm} flex-1`}>
                    Add to bag
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleWishlist(p.slug)}
                  className="t-ui text-ink underline underline-offset-4 hover:text-primary"
                  aria-label={`Remove ${p.name} from wishlist`}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
