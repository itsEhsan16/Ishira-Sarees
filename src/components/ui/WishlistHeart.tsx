"use client";

import { useBag } from "@/components/bag/BagProvider";
import { MaskIcon } from "./primitives";

/** The heart on a product card: saves or unsaves the saree. */
export default function WishlistHeart({ slug, name }: { slug: string; name: string }) {
  const { ready, wishlist, toggleWishlist } = useBag();
  const saved = ready && wishlist.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={() => toggleWishlist(slug)}
      className={`absolute right-3 top-3 grid size-8 place-items-center rounded-full transition-[transform,background-color,color] duration-500 ease-(--ease-silk) hover:scale-110 ${
        saved ? "bg-primary text-bg" : "bg-ivory/90 text-ink"
      }`}
    >
      <MaskIcon src="/images/product/heart.svg" size={16} />
    </button>
  );
}
