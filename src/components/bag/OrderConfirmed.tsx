"use client";

import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { WHATSAPP_DISPLAY } from "@/content/bag";
import type { Order } from "@/lib/data/types";
import { WHATSAPP } from "@/content/product";
import { formatAED } from "@/lib/format";
import { MaskIcon } from "@/components/ui/primitives";
import { outlineBtnSm, primaryBtnSm, Row } from "@/components/ui/form";
import LineThumb from "./LineThumb";

const DAY = 86_400_000;
const longDate = (d: Date, year = true) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(year ? { year: "numeric" } : {}) });
const time = (d: Date) => d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });

/** Shown while Stripe confirms a payment: checks again every few seconds. */
export function PaymentPending({ number }: { number: string }) {
  const router = useRouter();
  useEffect(() => {
    const t = window.setInterval(() => router.refresh(), 3000);
    return () => window.clearInterval(t);
  }, [router]);
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-[18px] py-24 text-center" aria-busy="true">
      <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">Confirming your payment</h1>
      <p className="t-body-l max-w-[520px] text-muted">Order {number}. This takes a few seconds. Please keep this page open.</p>
    </section>
  );
}

export function NoOrder() {
  return (
    <section className="container-x flex flex-col items-center gap-[18px] pb-[140px] pt-[110px] text-center">
      <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">We couldn&apos;t find that order</h1>
      <p className="t-body-l max-w-[520px] text-muted">Check the link in your receipt email, or sign in to see your orders.</p>
      <div className="flex flex-wrap justify-center gap-3.5">
        <Link href="/account/orders" className={primaryBtnSm}>
          Your orders
        </Link>
        <Link href="/shop" className={outlineBtnSm}>
          Shop sarees
        </Link>
      </div>
    </section>
  );
}

/**
 * Figma 141:2280 → 141:2366. The order comes from the server (the page checks
 * the private link key or that it belongs to the signed-in customer).
 */
export default function OrderConfirmed({ order, signedIn }: { order: Order; signedIn: boolean }) {
  const placed = new Date(order.paidAt ?? order.createdAt);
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
  // where the order is now: packing is next after payment
  const current = order.status === "delivered" ? 4 : order.status === "shipped" ? 2 : 1;
  if (order.status === "shipped" && order.shippedAt) steps[2].note = longDate(new Date(order.shippedAt), false);
  if (order.status === "delivered" && order.deliveredAt) steps[3].note = longDate(new Date(order.deliveredAt), false);
  const cancelled = order.status === "cancelled" || order.status === "refunded";

  const address = [order.address.building, order.address.apartment, order.address.area].filter(Boolean).join(", ");

  return (
    <>
      {/* Thank you — Figma 141:2280 */}
      <section className="container-x flex flex-col items-center gap-[18px] pb-14 pt-20 text-center">
        <div className="relative size-[110px] sm:size-[130px]">
          <Image src="/images/collections/peacock-medallion.png" alt="" fill priority sizes="130px" className="object-contain" />
        </div>
        <p className="t-label whitespace-pre text-gold">
          {cancelled ? `Order ${order.status}` : "Order confirmed"}  ·  {order.number}
        </p>
        <h1 className="font-display text-[clamp(44px,5vw,72px)] leading-none tracking-[0.01em] text-ink">Thank you, {order.firstName}</h1>
        <p className="t-body-l max-w-[620px] text-muted">
          {cancelled
            ? "This order was cancelled. If you were charged, the money goes back to your card within 5–10 days."
            : `We're getting your order ready. We've emailed your receipt to ${order.email}.`}
        </p>
      </section>

      {/* Timeline — Figma 141:2285 (only when something ships) */}
      {ships && !cancelled && (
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
          <p>{sameDay ? `Same-day · ${formatAED(q.delivery)}` : `Standard · ${q.delivery ? formatAED(q.delivery) : "Free"} · 2–4 days`}</p>
          {order.trackingNumber && (
            <p>
              {order.carrier || "Tracking"}:{" "}
              {order.trackingUrl ? (
                <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
                  {order.trackingNumber}
                </a>
              ) : (
                order.trackingNumber
              )}
            </p>
          )}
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
          <p>
            {q.total === 0 ? "Gift card" : order.paymentMethod === "apple-pay" ? "Apple Pay" : "Card"}
            {order.paymentProvider === "test" && q.total > 0 && " (test payment)"}
          </p>
          <p>
            Paid {formatAED(q.total)} on {longDate(placed)}
          </p>
          {order.invoiceNumber && <p>Invoice {order.invoiceNumber}</p>}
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
            {order.couponCode && q.discount > 0 && <Row label={`Code ${order.couponCode}`} value={`– ${formatAED(q.discount)}`} />}
            {q.giftCard > 0 && <Row label="Gift card" value={`– ${formatAED(q.giftCard)}`} />}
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
          <a href={`/api/invoice/${order.id}?key=${order.accessKey}`} target="_blank" rel="noreferrer" className={outlineBtnSm}>
            <MaskIcon src="/icons/download.svg" size={16} />
            Invoice
          </a>
        </div>
        <p className="text-[13px] leading-[1.2] tracking-[0.01em] text-muted">
          Questions? WhatsApp us on{" "}
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="hover:text-ink">
            {WHATSAPP_DISPLAY}
          </a>
          .
        </p>
        {signedIn && order.customerId ? (
          <Link href={`/account/orders/${order.id}`} className="text-[13px] leading-[1.2] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">
            See this order in your account →
          </Link>
        ) : !signedIn ? (
          <Link href="/account/register" className="text-[13px] leading-[1.2] tracking-[0.01em] text-ink underline underline-offset-4 hover:text-primary">
            Create an account with {order.email} to track this order →
          </Link>
        ) : null}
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
