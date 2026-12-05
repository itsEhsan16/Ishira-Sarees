"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ORDER_KEY, WHATSAPP_DISPLAY, type Order } from "@/content/bag";
import { WHATSAPP } from "@/content/product";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import { outlineBtnSm, primaryBtnSm, Row } from "@/components/ui/form";
import LineThumb from "./LineThumb";

const DAY = 86_400_000;
const noSubscribe = () => () => {};
const longDate = (d: Date, year = true) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}) });
const time = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });

/**
 * Figma 141:2280 → 141:2366. Shows the order saved by the checkout in this
 * browser tab. TODO(client): read the order from the backend once payments are live.
 */
export default function OrderConfirmed() {
  // undefined while rendering on the server, then the saved order (or null).
  const raw = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem(ORDER_KEY),
    () => undefined,
  );
  const order = useMemo<Order | null | undefined>(() => {
    if (raw === undefined) return undefined;
    try {
      return raw ? (JSON.parse(raw) as Order) : null;
    } catch {
      return null;
    }
  }, [raw]);

  if (order === undefined) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (order === null) {
    return (
      <section className="container-x flex flex-col items-center gap-[18px] pb-[140px] pt-[110px] text-center">
        <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">No recent order</h1>
        <p className="t-body-l max-w-[520px] text-muted">We couldn&apos;t find an order in this window. Check your email for your receipt.</p>
        <Link href="/shop" className={primaryBtnSm}>
          Shop sarees
        </Link>
      </section>
    );
  }

  const placed = new Date(order.placedAt);
  const sameDay = order.delivery === "same-day";
  const deliverOn = order.gift?.date ? new Date(`${order.gift.date}T00:00:00`) : new Date(placed.getTime() + (sameDay ? 0 : 4) * DAY);
  const q = order.quote;
  const g = order.gift;
  // Orders saved before gift cards existed have no `kind`: those are sarees.
  const cards = order.lines.filter((l) => l.kind === "gift-card");
  const ships = cards.length < order.lines.length;
  const cardCount = [ships, !!g, cards.length > 0, true].filter(Boolean).length;

  const steps = [
    { title: "Order confirmed", note: `Today, ${time(placed)}` },
    { title: "Packed", note: g ? (g.wrap === "box" ? "Gift box and note" : "Tissue, ribbon and note") : "Checked by hand" },
    { title: "Dispatched", note: sameDay ? "Today" : "Tomorrow" },
    { title: "Delivered", note: sameDay && !g?.date ? "Today" : longDate(deliverOn, false) },
  ];
  const current = 1; // packing is next

  const address = [order.address.building, order.address.apartment, order.address.area].filter(Boolean).join(", ");

  return (
    <>
      {/* Thank you — Figma 141:2280 */}
      <section className="container-x flex flex-col items-center gap-[18px] pb-14 pt-20 text-center">
        <div className="relative size-[110px] sm:size-[130px]">
          <Image src="/images/collections/peacock-medallion.png" alt="" fill priority sizes="130px" className="object-contain" />
        </div>
        <p className="t-label whitespace-pre text-gold">Order confirmed  ·  {order.number}</p>
        <h1 className="font-display text-[clamp(44px,5vw,72px)] leading-none tracking-[0.01em] text-ink">Thank you, {order.firstName}</h1>
        <p className="t-body-l max-w-[620px] text-muted">
          We&apos;re getting your order ready. We&apos;ve emailed your receipt to {order.email}.
        </p>
      </section>

      {/* Timeline — Figma 141:2285 (only when something ships) */}
      {ships && (
      <section className="container-x pb-[72px] xl:px-[200px]" aria-label="Order progress">
        <ol className="grid grid-cols-4">
          {steps.map((s, i) => {
            const done = i < current;
            const now = i === current;
            const line = (on: boolean, hidden: boolean) => `h-0.5 flex-1 ${hidden ? "bg-transparent" : on ? "bg-primary" : "bg-ink/15"}`;
            return (
              <li key={s.title} className="flex flex-col items-center gap-2.5 text-center" aria-current={now ? "step" : undefined}>
                <div className="flex w-full items-center">
                  <span className={line(i <= current, i === 0)} />
                  {done ? (
                    <span className="grid size-7 place-items-center rounded-full bg-primary text-bg">
                      <MaskIcon src="/icons/check.svg" size={12} />
                    </span>
                  ) : (
                    <span className={`size-7 rounded-full bg-bg ${now ? "border-2 border-primary" : "border-[1.5px] border-ink/25"}`} />
                  )}
                  <span className={line(i < current, i === steps.length - 1)} />
                </div>
                <p className={`px-1 text-[13px] leading-[1.2] tracking-[0.01em] sm:text-[14px] ${i <= current ? "text-ink" : "text-muted"}`}>{s.title}</p>
                <p className="px-1 text-[12px] leading-[1.2] tracking-[0.01em] text-muted">{s.note}</p>
              </li>
            );
          })}
        </ol>
      </section>
      )}

      {/* Details — Figma 141:2317 */}
      <section className={`container-x grid gap-6 pb-10 xl:px-[120px] ${cardCount >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {ships && (
        <DetailCard title="Delivery">
          <p>
            {order.firstName} {order.lastName}
          </p>
          <p>{address}</p>
          <p>
            {order.address.emirate}, UAE · {order.phone}
          </p>
          <p>{sameDay ? `Same-day · ${formatAED(q.delivery)} · Today` : "Standard · Free · 2–4 days"}</p>
        </DetailCard>
        )}
        {cards.length > 0 && (
          <DetailCard title={cards.length === 1 ? "Gift card" : "Gift cards"}>
            {cards.map((c) => (
              <p key={c.slug}>
                {formatAED(c.price)} · {c.note}
              </p>
            ))}
            <p>We&apos;ll email each one with your message</p>
          </DetailCard>
        )}
        {g && (
          <DetailCard title="Gift">
            <p>For {g.name}</p>
            <p>{g.wrap === "box" ? "Gift box with jasmine" : "Tissue and ribbon"}</p>
            {g.hidePrices && <p>No prices in the parcel</p>}
            {g.otherAddress && <p>To {g.otherAddress}</p>}
            {g.message && <p className="font-serif text-[20px] font-light italic leading-[1.15] tracking-[-0.01em] text-primary">“{g.message}”</p>}
          </DetailCard>
        )}
        <DetailCard title="Payment">
          <p>{order.payment.method === "apple-pay" ? "Apple Pay" : `Card ending ${order.payment.last4}`}</p>
          <p>
            Paid {formatAED(q.total)} on {longDate(placed)}
          </p>
          <p>Invoice emailed to you</p>
        </DetailCard>
      </section>

      {/* Items — Figma 141:2335 */}
      <section className="container-x grid gap-6 pb-14 lg:grid-cols-[minmax(0,1fr)_420px] xl:px-[120px]" aria-label="Items">
        <ul className="rounded-[14px] bg-sand/30 px-6 py-3 sm:px-7">
          {order.lines.map((l) => (
            <li key={l.slug} className="flex items-center gap-[18px] py-4">
              <LineThumb line={l} className="h-[90px] w-[72px] rounded-md" sizes="72px" />
              <div className="flex min-w-0 flex-1 flex-col gap-[3px] leading-[1.2]">
                <p className="font-serif text-[22px] text-ink">{l.name}</p>
                <p className="text-[12px] tracking-[0.01em] text-muted">{l.note}</p>
              </div>
              <p className="whitespace-nowrap text-[14px] leading-[1.2] tracking-[0.01em] text-ink">{formatAED(l.price)}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2.5 self-start rounded-[14px] bg-sand/30 px-7 py-[26px]">
          <dl className="flex flex-col gap-2.5 text-[13px] leading-[1.2] tracking-[0.01em]">
            <Row label="Subtotal" value={formatAED(q.subtotal)} />
            {q.wrap > 0 && <Row label="Gift box" value={formatAED(q.wrap)} />}
            <Row label="Delivery" value={q.delivery ? formatAED(q.delivery) : "Free"} />
            {order.code && <Row label={order.code} value={`– ${formatAED(q.discount)}`} />}
          </dl>
          <div className="h-px w-full bg-ink/14" />
          <p className="flex justify-between gap-4 text-[16px] leading-[1.2] tracking-[0.01em]">
            <span className="text-muted">Total paid · VAT incl.</span>
            <span className="text-ink">{formatAED(q.total)}</span>
          </p>
        </div>
      </section>

      {/* Actions — Figma 141:2366 */}
      <section className="container-x flex flex-col items-center gap-[18px] pb-[120px] text-center">
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link href="/shop" className={primaryBtnSm}>
            Continue shopping
          </Link>
          {/* TODO(client): link to the PDF invoice from the payment provider. */}
          <button type="button" onClick={() => window.print()} className={outlineBtnSm}>
            <MaskIcon src="/icons/download.svg" size={16} />
            Download invoice
          </button>
        </div>
        <p className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
          Questions? WhatsApp us on{" "}
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="hover:text-ink">
            {WHATSAPP_DISPLAY}
          </a>
          .
        </p>
        <Link href="/account/register" className="text-[13px] leading-[1.2] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">
          Create an account to track this order →
        </Link>
      </section>
    </>
  );
}

function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2.5 rounded-[14px] border border-ink/14 px-7 py-[26px] text-[14px] leading-[1.2] tracking-[0.01em] text-ink">
      <h2 className="t-label text-gold">{title}</h2>
      {children}
    </div>
  );
}
