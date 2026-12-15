"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { lineCount, toLine } from "@/content/bag";
import { relatedTo } from "@/content/product";
import { useStore } from "@/components/store/StoreProvider";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import { useLenis } from "@/components/motion/SmoothScroll";
import { useBag } from "./BagProvider";
import LineThumb from "./LineThumb";

/** Figma 140:2370 — "Added to your bag" drawer, opened by Add to bag. */
export default function BagDrawer() {
  const { drawer, closeDrawer, lines, has } = useBag();
  const { find, products, settings } = useStore();
  const lenis = useLenis();
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = drawer.open;

  const item = lines.find((l) => l.slug === drawer.slug) ?? (drawer.slug ? toLine({ kind: "saree", slug: drawer.slug, tailored: false }, find, settings) : null);
  const isGift = item?.kind === "gift-card";
  const detail = drawer.slug ? find(drawer.slug) : undefined;
  const suggestions = detail ? relatedTo(detail, products).filter((p) => !has(p.slug)).slice(0, 3) : [];
  const subtotal = lines.reduce((s, l) => s + l.price, 0);

  // Lock page scroll, focus the close button, close on Escape.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis, closeDrawer]);

  // Any navigation (View bag, checkout, a suggestion) closes it.
  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  return (
    <div className={`fixed inset-0 z-[70] overflow-hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        aria-hidden
        onClick={closeDrawer}
        className={`absolute inset-0 bg-ink/45 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-drawer-title"
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col gap-[22px] overflow-y-auto bg-bg px-6 py-8 transition-transform duration-700 ease-(--ease-silk) sm:px-9 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid size-6 place-items-center rounded-full bg-primary text-bg">
              <MaskIcon src="/icons/check.svg" size={12} />
            </span>
            <h2 id="bag-drawer-title" className="font-serif text-[26px] leading-[1.2] text-ink">
              Added to your bag
            </h2>
          </div>
          <button ref={closeRef} type="button" onClick={closeDrawer} aria-label="Close" className="-m-2 p-2 text-ink hover:text-primary">
            <MaskIcon src="/icons/close-lg.svg" size={14} />
          </button>
        </div>

        <div className="h-px w-full bg-ink/14" />

        {item && (
          <div className="flex items-start gap-[18px]">
            <LineThumb line={item} className="h-[138px] w-[110px]" sizes="110px" />
            <div className="flex min-w-0 flex-col gap-1.5 leading-[1.2]">
              <p className="font-serif text-[22px] text-ink">{item.name}</p>
              <p className="text-[13px] tracking-[0.01em] text-muted">{item.note}</p>
              <p className="text-[15px] tracking-[0.01em] text-ink">{formatAED(item.price)}</p>
              <p className="text-[12px] tracking-[0.01em] text-gold">
                {isGift ? item.detail : "One of a kind. Check out soon to make it yours."}
              </p>
            </div>
          </div>
        )}

        <div className="h-px w-full bg-ink/14" />

        <p className="flex justify-between leading-[1.2]">
          <span className="text-[14px] tracking-[0.01em] text-muted">Bag subtotal · {lineCount(lines)}</span>
          <span className="text-[15px] tracking-[0.01em] text-ink">{formatAED(subtotal)}</span>
        </p>

        <Link
          href="/checkout"
          className="t-ui flex w-full items-center justify-center gap-2.5 rounded-full bg-primary px-7 py-[18px] text-bg transition-colors duration-300 hover:bg-dark"
        >
          <MaskIcon src="/icons/lock.svg" size={14} />
          Continue to checkout
        </Link>
        <Link
          href="/bag"
          className="t-ui flex w-full items-center justify-center rounded-full border border-primary px-7 py-[18px] text-primary transition-colors duration-300 hover:bg-primary/8"
        >
          View bag
        </Link>

        <p className="flex items-center gap-3 rounded-[10px] bg-sand/35 px-4 py-3.5 text-[13px] leading-[1.2] tracking-[0.01em] text-ink">
          <MaskIcon src="/icons/gift.svg" size={22} className="text-primary" />
          {isGift ? "Gift cards arrive by email with your message." : "Buying a gift? Add wrapping and a note at checkout."}
        </p>
        {!isGift && <p className="text-[12px] leading-[1.2] tracking-[0.01em] text-muted">Free, insured delivery across the UAE</p>}

        {suggestions.length > 0 && (
          <div className="flex flex-col gap-3 pt-3">
            <p className="t-label text-ink">You may also like</p>
            <ul className="grid grid-cols-3 gap-3">
              {suggestions.map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className="group flex flex-col gap-1.5 leading-[1.2]">
                    <span className="relative block h-[150px] overflow-hidden rounded-lg bg-sand">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="135px"
                        className="object-cover transition-transform duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.05]"
                      />
                    </span>
                    <span className="text-[13px] tracking-[0.01em] text-ink">{p.name}</span>
                    <span className="text-[12px] tracking-[0.01em] text-muted">{formatAED(p.priceAed)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}
