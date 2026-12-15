"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { giftCardWhen, lineCount, trustPoints, type BagLine } from "@/content/bag";
import { computeQuote } from "@/lib/pricing-core";
import { useStore } from "@/components/store/StoreProvider";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import ProductCard from "@/components/ui/ProductCard";
import { outlineBtnSm, primaryBtn, primaryBtnSm, Row } from "@/components/ui/form";
import { useBag } from "./BagProvider";
import LineThumb from "./LineThumb";


// Everything here depends on the bag saved in the browser, so none of it uses
// the page's scroll-reveal attributes (it renders after the motion is set up).
export default function BagView() {
  const { ready, lines } = useBag();
  if (!ready) return <div className="min-h-[70vh]" aria-busy="true" />;
  return lines.length ? <FilledBag lines={lines} /> : <EmptyBag />;
}

/** Figma 141:2490 */
function EmptyBag() {
  return (
    <section className="container-x flex flex-col items-center gap-[18px] pb-[140px] pt-[110px] text-center">
      <div className="relative h-[120px] w-[140px]">
        <Image src="/images/product/illustration-folded-saree.png" alt="" fill sizes="140px" className="object-contain" />
      </div>
      <h1 className="font-display text-[clamp(44px,4.2vw,60px)] leading-none tracking-[0.01em] text-ink">Your bag is empty</h1>
      <p className="t-body-l max-w-[520px] text-muted">Find a saree you love and it will show up here.</p>
      <div className="flex flex-wrap justify-center gap-3.5 pt-2.5">
        <Link href="/shop" className={primaryBtnSm}>
          Shop sarees
        </Link>
        <Link href="/account/wishlist" className={outlineBtnSm}>
          View your wishlist
        </Link>
      </div>
    </section>
  );
}

function FilledBag({ lines }: { lines: BagLine[] }) {
  const { has } = useBag();
  const { products, settings } = useStore();
  const q = computeQuote(lines, { delivery: "standard", wrap: null }, settings, null);
  const related = products.filter((p) => !has(p.slug) && p.stock > 0).slice(0, 4);
  const soldOut = lines.filter((l) => l.soldOut);

  return (
    <>
      {/* Figma 140:2432 — header */}
      <section className="container-x pb-8 pt-16 xl:px-[120px]">
        <nav aria-label="Breadcrumb" className="t-label text-muted">
          <ol className="flex gap-3">
            <li>
              <Link href="/" className="link-u">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">Bag</li>
          </ol>
        </nav>
        <div className="mt-3.5 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-[clamp(48px,5vw,72px)] leading-none tracking-[0.01em] text-ink">Your bag</h1>
          <p className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
            {lineCount(lines)} ·{" "}
            <Link href="/shop" className="text-ink underline underline-offset-4 hover:text-primary">
              Continue shopping
            </Link>
          </p>
        </div>
      </section>

      {/* Figma 140:2437 — items + summary */}
      <section className="container-x grid gap-12 pb-[120px] pt-2 lg:grid-cols-[minmax(0,680fr)_minmax(0,440fr)] lg:gap-[clamp(40px,5.5vw,80px)] xl:px-[120px]">
        <div>
          <div className="t-label flex justify-between border-b border-ink/14 pb-3.5 text-muted">
            <span>{lines.every((l) => l.kind === "saree") ? "Saree" : "Item"}</span>
            <span>Price</span>
          </div>
          <ul>
            {lines.map((l) => (
              <BagRow key={l.slug} line={l} />
            ))}
          </ul>
          <div className="mt-7 flex items-center gap-4 rounded-xl bg-sand/35 px-[22px] py-5">
            <MaskIcon src="/icons/gift.svg" size={22} className="text-primary" />
            <div className="flex flex-1 flex-col gap-[3px] leading-[1.2]">
              <p className="text-[15px] tracking-[0.01em] text-ink">Buying a gift?</p>
              <p className="max-w-[440px] text-[13px] tracking-[0.01em] text-muted">
                Add gift wrapping and a note at checkout. We never put prices in the parcel.
              </p>
            </div>
            <div className="relative hidden size-[90px] shrink-0 sm:block">
              <Image src="/images/journal/jasmine.png" alt="" fill sizes="90px" className="object-contain" />
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-[18px] self-start rounded-2xl bg-sand/35 p-6 sm:p-8 lg:sticky lg:top-24" aria-labelledby="summary-title">
          <h2 id="summary-title" className="font-serif text-[28px] leading-[1.2] text-ink">
            Summary
          </h2>
          <dl className="flex flex-col gap-2.5 text-[13px] leading-[1.2] tracking-[0.01em]">
            <Row label="Subtotal" value={formatAED(q.subtotal)} />
            <Row label="Delivery · Standard" value={q.delivery ? formatAED(q.delivery) : "Free"} />
            <Row label="Gift wrapping" value="Chosen at checkout" />
          </dl>
          <div className="h-px w-full bg-ink/14" />
          <p className="flex items-baseline justify-between leading-[1.2]">
            <span className="flex flex-col gap-0.5">
              <span className="whitespace-nowrap text-[15px] tracking-[0.01em] text-ink">Estimated total</span>
              <span className="text-[12px] tracking-[0.01em] text-muted">VAT included</span>
            </span>
            <span className="whitespace-nowrap font-serif text-[30px] text-ink">{formatAED(q.total)}</span>
          </p>
          {soldOut.length > 0 ? (
            <p role="alert" className="rounded-lg bg-oxblood/8 px-4 py-3 text-[13px] leading-[1.4] text-oxblood">
              {soldOut.map((l) => l.name).join(", ")} {soldOut.length === 1 ? "has" : "have"} just sold out. Remove {soldOut.length === 1 ? "it" : "them"} to
              check out.
            </p>
          ) : (
            <>
              <Link href="/checkout" className={primaryBtn}>
                <MaskIcon src="/icons/lock.svg" size={14} />
                Continue to checkout
              </Link>
              <Link
                href="/checkout?pay=apple-pay"
                className="t-ui flex items-center justify-center whitespace-pre rounded-full bg-ink py-4 text-bg transition-opacity hover:opacity-90"
              >
                Pay with  Apple Pay
              </Link>
            </>
          )}
          <p className="text-[12px] leading-[1.2] tracking-[0.01em] text-muted">Have a discount or gift card? Add it at checkout.</p>
          <TrustList className="pt-1.5" />
        </aside>
      </section>

      {/* Figma 140:2522 — related */}
      {related.length > 0 && (
        <section className="container-x pb-section" aria-labelledby="bag-related-title">
          <h2 id="bag-related-title" className="t-heading-l text-ink">
            You may also like
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug}>
                <ProductCard product={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

const rowLink = "text-[13px] leading-[1.2] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary";

function GiftCardRow({ line: l }: { line: BagLine }) {
  const { remove } = useBag();
  const g = l.gift!;
  return (
    <li className="flex gap-4 border-b border-ink/14 py-7 sm:gap-6">
      <Link href="/gift-cards" aria-label="Gift cards" className="block">
        <LineThumb line={l} className="h-[150px] w-[120px] sm:h-[188px] sm:w-[150px]" sizes="150px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <div className="flex w-full items-start justify-between gap-4">
          <Link href="/gift-cards" className="font-serif text-[clamp(22px,1.8vw,26px)] leading-[1.2] text-ink hover:text-primary">
            {l.name}
          </Link>
          <p className="pt-1 text-[16px] leading-[1.2] tracking-[0.01em] whitespace-nowrap text-ink">{formatAED(l.price)}</p>
        </div>
        <p className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
          For {g.to} · {l.detail}
        </p>
        <p className="text-[12px] leading-[1.2] tracking-[0.01em] text-gold">{giftCardWhen(g)} by email</p>
        {g.message && <p className="max-w-[420px] font-serif text-[16px] italic leading-[1.3] text-ink/80">&ldquo;{g.message}&rdquo;</p>}
        <div className="flex flex-wrap items-center gap-5 pt-2.5">
          <button type="button" className={rowLink} onClick={() => remove(l.slug)}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

function BagRow({ line: l }: { line: BagLine }) {
  const { setTailored, remove, moveToWishlist } = useBag();
  const { settings } = useStore();
  if (l.kind === "gift-card") return <GiftCardRow line={l} />;
  const href = `/products/${l.slug}`;
  const link = rowLink;

  return (
    <li className="flex gap-4 border-b border-ink/14 py-7 sm:gap-6">
      <Link href={href} className="relative h-[150px] w-[120px] shrink-0 overflow-hidden rounded-[10px] bg-sand sm:h-[188px] sm:w-[150px]">
        <Image src={l.image!} alt={l.name} fill sizes="150px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <div className="flex w-full items-start justify-between gap-4">
          <Link href={href} className="font-serif text-[clamp(22px,1.8vw,26px)] leading-[1.2] text-ink hover:text-primary">
            {l.name}
          </Link>
          <p className="pt-1 text-[16px] leading-[1.2] tracking-[0.01em] whitespace-nowrap text-ink">{formatAED(l.price)}</p>
        </div>
        <p className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">{l.detail}</p>
        <p className="flex flex-wrap items-center gap-2 rounded-full border border-ink/25 px-3 py-[7px] text-[12px] leading-[1.2] tracking-[0.01em] text-ink">
          <span className="whitespace-nowrap">Blouse: {l.tailored ? `Tailored to measure (+${formatAED(settings.tailoringAed)})` : "Unstitched"}</span>
          <button
            type="button"
            className="underline underline-offset-2 hover:text-primary"
            onClick={() => setTailored(l.slug, !l.tailored)}
            aria-label={l.tailored ? `Change ${l.name} to an unstitched blouse` : `Change ${l.name} to a tailored blouse`}
          >
            Change
          </button>
        </p>
        {l.soldOut ? (
          <p className="text-[12px] font-medium leading-[1.2] tracking-[0.01em] text-oxblood">Sold out</p>
        ) : (
          <p className="text-[12px] leading-[1.2] tracking-[0.01em] text-gold">
            {l.tailored ? "We'll ask for measurements after you order" : "Only 1 available"}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-5 pt-2.5">
          <button type="button" className={`flex items-center gap-1.5 ${link}`} onClick={() => moveToWishlist(l.slug)}>
            <MaskIcon src="/images/product/heart.svg" size={16} />
            Move to wishlist
          </button>
          <button type="button" className={link} onClick={() => remove(l.slug)}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export function TrustList({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-col gap-2 ${className}`}>
      {trustPoints.map((t) => (
        <li key={t} className="flex items-center gap-2.5 text-[12px] leading-[1.2] tracking-[0.01em] text-muted">
          <MaskIcon src="/icons/check.svg" size={12} className="text-gold" />
          {t}
        </li>
      ))}
    </ul>
  );
}
