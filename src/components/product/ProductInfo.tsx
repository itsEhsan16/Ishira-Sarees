"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useId, useState } from "react";
import { perks, WHATSAPP, type ProductDetail } from "@/content/product";
import { useStore } from "@/components/store/StoreProvider";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import { useBag } from "@/components/bag/BagProvider";

/**
 * Figma 105:1955 — Info column: name, price, colour, blouse option, stock,
 * add to bag + wishlist, perks and accordions.
 * Add to bag opens the bag drawer (Figma 140:2190).
 */
export default function ProductInfo({ product: p }: { product: ProductDetail }) {
  const [tailored, setTailored] = useState(false);
  const bag = useBag();
  const { find, settings } = useStore();
  const BLOUSE_TAILORING_AED = settings.tailoringAed;
  // live stock (the page itself may be cached)
  const stock = find(p.slug)?.stock ?? p.stock;
  const soldOut = stock < 1;
  const inBag = bag.has(p.slug);
  const saved = bag.wishlist.includes(p.slug);
  const [open, setOpen] = useState(0); // Description open by default
  // unique per page instance — Next keeps recently visited pages alive (hidden)
  const uid = useId();

  const total = p.priceAed + (tailored ? BLOUSE_TAILORING_AED : 0);
  const accordions = [{ title: "Description", body: p.description }, ...p.sections];

  return (
    <div className="flex flex-col items-start gap-[22px]">
      <div className="relative size-16">
        <Image src="/images/motif-peacock.png" alt="" fill sizes="64px" className="object-contain" />
      </div>
      <p className="t-label text-gold">{p.eyebrow}</p>
      <h1 className="font-display text-[clamp(44px,4.1vw,58px)] leading-none tracking-[0.01em] text-ink">{p.name}</h1>
      <p className="font-serif text-[clamp(22px,1.8vw,26px)] italic leading-[1.15] text-primary">{p.tagline}</p>
      <p className="flex items-baseline gap-4">
        <span className="font-serif text-[30px] leading-[1.2] text-ink">{formatAED(total)}</span>
        <span className="text-[13px] tracking-[0.01em] text-muted">VAT included</span>
      </p>

      <div className="h-px w-full bg-ink/15" />

      <p className="t-ui flex items-center gap-3.5 text-muted">
        Colour
        <span aria-hidden className="size-[22px] rounded-full border-[1.5px] border-ink" style={{ backgroundColor: p.swatch }} />
        <span className="text-ink">{p.colourName}</span>
      </p>

      <fieldset className="flex w-full flex-col gap-3">
        <legend className="t-ui mb-3 text-muted">Blouse</legend>
        <div className="flex flex-wrap gap-2.5">
          {[
            { id: false, label: "Unstitched (included)" },
            { id: true, label: `Tailored · +${formatAED(BLOUSE_TAILORING_AED)}` },
          ].map((o) => (
            <label
              key={String(o.id)}
              className={`cursor-pointer rounded-full px-4 py-2.5 text-[13px] leading-[1.2] tracking-[0.01em] transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-gold ${
                tailored === o.id ? "bg-ink text-bg" : "border border-ink/30 text-ink hover:border-ink/60"
              }`}
            >
              <input type="radio" name="blouse" className="sr-only" checked={tailored === o.id} onChange={() => setTailored(o.id)} />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>

      <p className={`flex items-center gap-2.5 text-[13px] tracking-[0.01em] ${soldOut ? "text-oxblood" : "text-ink"}`}>
        <span aria-hidden className={`size-2 rounded-full ${soldOut ? "bg-oxblood" : "bg-gold"}`} />
        {soldOut ? "Sold out. Save it to your wishlist and we'll show similar sarees." : `Only ${stock} available`}
      </p>

      <div className="flex w-full gap-3">
        <button
          type="button"
          onClick={() => bag.add(p.slug, tailored)}
          disabled={soldOut}
          className="t-ui flex-1 rounded-full bg-primary py-5 text-bg transition-colors duration-300 hover:bg-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {soldOut ? "Sold out" : inBag ? `Update bag  ·  ${formatAED(total)}` : `Add to bag  ·  ${formatAED(total)}`}
        </button>
        <button
          type="button"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          onClick={() => bag.toggleWishlist(p.slug)}
          className={`grid w-[62px] place-items-center rounded-full border transition-colors duration-300 ${
            saved ? "border-primary bg-primary text-bg" : "border-ink/30 text-ink hover:border-ink/60"
          }`}
        >
          <MaskIcon src="/images/product/heart.svg" size={20} />
        </button>
      </div>
      <p role="status" className={`-mt-3 text-[13px] text-primary ${inBag ? "" : "sr-only"}`}>
        {inBag ? `${p.name} is in your bag.` : ""}
      </p>

      <p className="t-ui flex gap-6 text-ink">
        <Link href="/draping-studio" className="underline underline-offset-4 hover:text-primary">
          Book a private viewing
        </Link>
        <a href={WHATSAPP} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">
          Ask on WhatsApp
        </a>
      </p>

      <ul className="flex w-full flex-col gap-3.5 rounded-xl bg-sand/45 p-5">
        {perks.map((k) => (
          <li key={k.text} className="flex items-center gap-3 text-[13px] tracking-[0.01em] text-ink">
            <MaskIcon src={k.icon} size={20} />
            {k.text}
          </li>
        ))}
      </ul>

      <div className="w-full">
        {accordions.map((a, i) => {
          const isOpen = open === i;
          return (
            <div key={a.title} className="border-t border-ink/15">
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-acc-${i}`}
                  id={`${uid}-acc-btn-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between py-[18px] font-serif text-[20px] leading-[1.2] text-ink"
                >
                  {a.title}
                  <span aria-hidden className="text-[22px]">
                    {isOpen ? "–" : "+"}
                  </span>
                </button>
              </h2>
              <div
                id={`${uid}-acc-${i}`}
                role="region"
                aria-labelledby={`${uid}-acc-btn-${i}`}
                className={`grid transition-[grid-template-rows] duration-500 ease-(--ease-silk) ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden" inert={!isOpen}>
                  <p className="t-body-m pb-[18px] text-muted">{a.body}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
