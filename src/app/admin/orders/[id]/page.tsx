import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle, Panel, dateTime } from "@/components/admin/ui";
import OrderAdminForm from "@/components/admin/OrderAdminForm";
import OrderStatusPill from "@/components/account/OrderStatus";
import LineThumb from "@/components/bag/LineThumb";
import { Row } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";
import { NEXT_STATUS } from "@/lib/order-flow";

export const metadata: Metadata = { title: "Order" };

export default function AdminOrder(props: PageProps<"/admin/orders/[id]">) {
  return <OrderView params={props.params} />;
}

async function OrderView({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const o = await db.orders.get(id);
  if (!o) notFound();
  const q = o.quote;
  const ships = o.lines.some((l) => l.kind === "saree");
  const customer = o.customerId ? await db.customers.get(o.customerId) : null;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/orders" className="text-[13px] underline underline-offset-4">
        ← Orders
      </Link>
      <AdminTitle
        title={o.number}
        sub={`Placed ${dateTime(o.createdAt)}${o.invoiceNumber ? ` · Invoice ${o.invoiceNumber}` : ""}`}
        action={<OrderStatusPill status={o.status} />}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-6">
          <Panel title="Items">
            <ul className="flex flex-col divide-y divide-ink/8">
              {o.lines.map((l, i) => (
                <li key={`${l.slug}-${i}`} className="flex items-center gap-4 py-3">
                  <LineThumb line={l} className="h-[72px] w-[58px] rounded-md" sizes="58px" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-[14px]">
                    <span className="text-ink">{l.name}</span>
                    <span className="text-[12px] text-muted">{l.note}</span>
                    {l.gift && (
                      <span className="text-[12px] text-muted">
                        To {l.gift.to} ({l.gift.email}) from {l.gift.from}
                        {l.gift.date ? ` · send ${l.gift.date}` : ""}
                      </span>
                    )}
                  </div>
                  <span className="text-[14px] text-ink">{formatAED(l.price)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-2 border-t border-ink/10 pt-4 text-[13px]">
              <Row label="Subtotal" value={formatAED(q.subtotal)} />
              {q.wrap > 0 && <Row label="Gift box" value={formatAED(q.wrap)} />}
              {ships && <Row label={o.delivery === "same-day" ? "Same-day delivery" : "Standard delivery"} value={q.delivery ? formatAED(q.delivery) : "Free"} />}
              {q.discount > 0 && <Row label={`Code ${o.couponCode}`} value={`– ${formatAED(q.discount)}`} />}
              {q.giftCard > 0 && <Row label={`Gift card ${o.giftCardCode}`} value={`– ${formatAED(q.giftCard)}`} />}
              <Row label="Total (VAT included)" value={formatAED(q.total)} labelClass="text-ink" />
              <Row label="Of which VAT" value={`AED ${q.vat.toFixed(2)}`} />
            </dl>
          </Panel>

          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Customer">
              <div className="flex flex-col gap-1 text-[14px] text-ink">
                <p>
                  {o.firstName} {o.lastName}
                </p>
                <a href={`mailto:${o.email}`} className="underline underline-offset-4">
                  {o.email}
                </a>
                <a href={`tel:${o.phone.replace(/\s/g, "")}`}>{o.phone}</a>
                <p className="text-[12px] text-muted">
                  {customer ? (
                    <Link href={`/admin/customers?q=${encodeURIComponent(customer.email)}`} className="underline underline-offset-4">
                      Has an account
                    </Link>
                  ) : (
                    "Guest checkout"
                  )}
                </p>
              </div>
            </Panel>
            {ships && (
              <Panel title="Delivery">
                <div className="flex flex-col gap-1 text-[14px] text-ink">
                  <p>{[o.address.building, o.address.apartment].filter(Boolean).join(", ")}</p>
                  <p>
                    {o.address.area}, {o.address.emirate}
                  </p>
                  <p className="text-muted">{o.delivery === "same-day" ? "Same-day in Dubai" : "Standard, 2–4 days"}</p>
                </div>
              </Panel>
            )}
            {o.gift && (
              <Panel title="Gift">
                <div className="flex flex-col gap-1 text-[14px] text-ink">
                  <p>For {o.gift.name}</p>
                  <p>{o.gift.wrap === "box" ? "Gift box with jasmine" : "Tissue and ribbon"}</p>
                  {o.gift.date && <p>Deliver on {o.gift.date}</p>}
                  {o.gift.hidePrices && <p className="text-oxblood">No prices in the parcel</p>}
                  {o.gift.otherAddress && <p>Send to: {o.gift.otherAddress}</p>}
                  {o.gift.message && <p className="mt-1 font-serif italic text-primary">“{o.gift.message}”</p>}
                </div>
              </Panel>
            )}
            <Panel title="Payment">
              <div className="flex flex-col gap-1 text-[14px] text-ink">
                <p>
                  {o.paymentProvider === "test" ? "Test payment" : "Stripe"} · {o.paymentMethod === "apple-pay" ? "Apple Pay" : "Card"}
                </p>
                <p className="text-muted">Payment: {o.paymentStatus}</p>
                {o.paymentRef && <p className="break-all text-[12px] text-muted">{o.paymentRef}</p>}
                {o.invoiceNumber && (
                  <a href={`/api/invoice/${o.id}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                    Open invoice
                  </a>
                )}
              </div>
            </Panel>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Update">
            <OrderAdminForm order={o} next={NEXT_STATUS[o.status]} />
          </Panel>
          <Panel title="History">
            <ol className="flex flex-col gap-3 text-[13px]">
              {[...o.history].reverse().map((h, i) => (
                <li key={i} className="flex flex-col gap-0.5">
                  <span className="text-ink">
                    {h.from && h.from !== h.to ? `${h.from} → ${h.to}` : h.to}
                    {h.note && ` · ${h.note}`}
                  </span>
                  <span className="text-muted">
                    {dateTime(h.at)} · {h.by}
                  </span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
