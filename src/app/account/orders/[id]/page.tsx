import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AccountShell from "@/components/account/AccountShell";
import OrderStatusPill from "@/components/account/OrderStatus";
import LineThumb from "@/components/bag/LineThumb";
import { Row } from "@/components/ui/form";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Order | Ishira", robots: { index: false } };

const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function OrderPage(props: PageProps<"/account/orders/[id]">) {
  return (
    <AccountShell title="Order" active="/account/orders">
      <OrderDetail params={props.params} />
    </AccountShell>
  );
}

async function OrderDetail({ params }: { params: PageProps<"/account/orders/[id]">["params"] }) {
  const { id } = await params;
  const user = await requireUser(`/account/orders/${id}`);
  const o = await db.orders.get(id);
  if (!o || o.customerId !== user.id) notFound();
  const q = o.quote;
  const ships = o.lines.some((l) => l.kind === "saree");
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="font-serif text-[28px] leading-[1.15] text-ink">{o.number}</p>
          <p className="text-[13px] text-muted">Placed {when(o.createdAt)}</p>
        </div>
        <OrderStatusPill status={o.status} />
      </div>

      {o.trackingNumber && (
        <p className="rounded-xl bg-sand/40 px-5 py-4 text-[14px] text-ink">
          {o.carrier || "Tracking"} · {o.trackingNumber}
          {o.trackingUrl && (
            <>
              {" · "}
              <a href={o.trackingUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                Track your parcel
              </a>
            </>
          )}
        </p>
      )}

      <ul className="flex flex-col divide-y divide-ink/10 rounded-2xl bg-sand/30 px-5">
        {o.lines.map((l, i) => (
          <li key={`${l.slug}-${i}`} className="flex items-center gap-4 py-4">
            <LineThumb line={l} className="h-[80px] w-[64px] rounded-md" sizes="64px" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {l.kind === "saree" ? (
                <Link href={`/products/${l.slug}`} className="font-serif text-[20px] text-ink hover:text-primary">
                  {l.name}
                </Link>
              ) : (
                <p className="font-serif text-[20px] text-ink">{l.name}</p>
              )}
              <p className="text-[12px] text-muted">{l.note}</p>
            </div>
            <p className="t-ui whitespace-nowrap text-ink">{formatAED(l.price)}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 md:grid-cols-2">
        {ships && (
          <div className="flex flex-col gap-1.5 rounded-2xl border border-ink/12 p-5 text-[14px] text-ink">
            <h2 className="t-label mb-1 text-gold">Delivery</h2>
            <p>
              {o.firstName} {o.lastName}
            </p>
            <p>{[o.address.building, o.address.apartment, o.address.area].filter(Boolean).join(", ")}</p>
            <p>
              {o.address.emirate}, UAE · {o.phone}
            </p>
            <p className="text-muted">{o.delivery === "same-day" ? "Same-day in Dubai" : "Standard, 2–4 working days"}</p>
          </div>
        )}
        <div className="flex flex-col gap-2.5 rounded-2xl border border-ink/12 p-5">
          <h2 className="t-label mb-1 text-gold">Payment</h2>
          <dl className="flex flex-col gap-2 text-[13px]">
            <Row label="Subtotal" value={formatAED(q.subtotal)} />
            {q.wrap > 0 && <Row label="Gift box" value={formatAED(q.wrap)} />}
            {ships && <Row label="Delivery" value={q.delivery ? formatAED(q.delivery) : "Free"} />}
            {q.discount > 0 && <Row label={`Code ${o.couponCode}`} value={`– ${formatAED(q.discount)}`} />}
            {q.giftCard > 0 && <Row label="Gift card" value={`– ${formatAED(q.giftCard)}`} />}
            <Row label="Total (VAT included)" value={formatAED(q.total)} labelClass="text-ink" />
          </dl>
          {o.invoiceNumber && (
            <a href={`/api/invoice/${o.id}`} target="_blank" rel="noreferrer" className="t-ui mt-2 self-start underline underline-offset-4 hover:text-primary">
              Invoice {o.invoiceNumber}
            </a>
          )}
        </div>
      </div>

      {o.history.length > 0 && (
        <section aria-labelledby="history" className="flex flex-col gap-3">
          <h2 id="history" className="t-label text-gold">
            History
          </h2>
          <ol className="flex flex-col gap-2 text-[13px] text-muted">
            {o.history
              .filter((h) => h.from !== h.to)
              .map((h, i) => (
                <li key={i}>
                  {when(h.at)} · {h.to === "paid" ? "Payment received" : h.to === "shipped" ? "Sent" : h.to.charAt(0).toUpperCase() + h.to.slice(1)}
                </li>
              ))}
          </ol>
        </section>
      )}

      <p className="text-[13px] text-muted">
        Need help with this order?{" "}
        <Link href="/contact" className="text-ink underline underline-offset-4">
          Contact us
        </Link>
      </p>
    </div>
  );
}
