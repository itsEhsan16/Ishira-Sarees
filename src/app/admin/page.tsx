import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Empty, Panel, Stat, Table, td, th, shortDate } from "@/components/admin/ui";
import OrderStatusPill from "@/components/account/OrderStatus";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";
import { sendDueGiftCards } from "@/lib/orders";
import { siteOrigin } from "@/lib/site";

export const metadata: Metadata = { title: "Overview" };

export default function AdminHome(props: PageProps<"/admin">) {
  return <Overview searchParams={props.searchParams} />;
}

const RANGES = { "7": "Last 7 days", "30": "Last 30 days", all: "All time" } as const;
const rangeStart = (range: keyof typeof RANGES) => (range === "all" ? null : new Date(Date.now() - Number(range) * 864e5).toISOString());

async function Overview({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const range = (typeof sp.range === "string" && sp.range in RANGES ? sp.range : "30") as keyof typeof RANGES;
  const from = rangeStart(range);

  // there's no scheduler, so gift cards dated for today go out when the admin opens this page
  await sendDueGiftCards(await siteOrigin());

  const [summary, products, orders, settings, messages, bookings] = await Promise.all([
    db.orders.summary(from),
    db.products.list(),
    db.orders.list({ status: "all" }),
    db.settings.get(),
    db.messages.list(),
    db.bookings.list(),
  ]);
  const toShip = orders.filter((o) => o.status === "paid" || o.status === "processing");
  const lowStock = products.filter((p) => p.status === "active" && p.stock < (p.lowStockThreshold || settings.defaultLowStock));
  const recent = orders.filter((o) => o.status !== "pending").slice(0, 8);
  const newMessages = messages.filter((m) => m.status === "new").length;
  const newBookings = bookings.filter((b) => b.status === "new").length;

  return (
    <div className="flex flex-col gap-6">
      <AdminTitle
        title="Overview"
        action={
          <div className="flex gap-2">
            {Object.entries(RANGES).map(([k, v]) => (
              <Link key={k} href={`/admin?range=${k}`} className={`rounded-full px-3.5 py-1.5 text-[13px] ${k === range ? "bg-ink text-bg" : "border border-ink/20 text-ink"}`}>
                {v}
              </Link>
            ))}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders" value={String(summary.orders)} note={RANGES[range]} />
        <Stat label="Sales" value={formatAED(summary.revenue)} note="VAT included" />
        <Stat label="Average order" value={formatAED(summary.averageOrder)} />
        <Stat label="To pack and send" value={String(toShip.length)} note={toShip.length ? "Paid, not sent yet" : "All sent"} />
      </div>

      {(newMessages > 0 || newBookings > 0) && (
        <div className="flex flex-wrap gap-3 text-[14px]">
          {newMessages > 0 && (
            <Link href="/admin/messages" className="rounded-full bg-gold/20 px-4 py-2 text-ink">
              {newMessages} new {newMessages === 1 ? "message" : "messages"}
            </Link>
          )}
          {newBookings > 0 && (
            <Link href="/admin/bookings" className="rounded-full bg-gold/20 px-4 py-2 text-ink">
              {newBookings} studio {newBookings === 1 ? "visit" : "visits"} to confirm
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Best sellers">
          {summary.top.length ? (
            <ol className="flex flex-col gap-2.5 text-[14px]">
              {summary.top.slice(0, 5).map((t, i) => (
                <li key={t.slug} className="flex justify-between gap-4">
                  <span className="text-ink">
                    {i + 1}. {t.name}
                  </span>
                  <span className="text-muted">
                    {t.sold} sold · {formatAED(t.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[14px] text-muted">No sales in this period yet.</p>
          )}
        </Panel>
        <Panel title="Low stock" action={<Link href="/admin/products?status=active" className="text-[13px] underline underline-offset-4">All sarees</Link>}>
          {lowStock.length ? (
            <ul className="flex flex-col gap-2.5 text-[14px]">
              {lowStock.slice(0, 8).map((p) => (
                <li key={p.id} className="flex justify-between gap-4">
                  <Link href={`/admin/products/${p.id}`} className="text-ink hover:underline">
                    {p.name}
                  </Link>
                  <span className={p.stock === 0 ? "text-oxblood" : "text-muted"}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                </li>
              ))}
              {lowStock.length > 8 && <li className="text-muted">and {lowStock.length - 8} more</li>}
            </ul>
          ) : (
            <p className="text-[14px] text-muted">Nothing is running low.</p>
          )}
        </Panel>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="t-label text-gold">Recent orders</h2>
          <Link href="/admin/orders" className="text-[13px] underline underline-offset-4">
            All orders
          </Link>
        </div>
        {recent.length ? (
          <Table>
            <thead>
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className={td}>
                    <Link href={`/admin/orders/${o.id}`} className="underline underline-offset-4">
                      {o.number}
                    </Link>
                  </td>
                  <td className={td}>
                    {o.firstName} {o.lastName}
                  </td>
                  <td className={td}>{shortDate(o.createdAt)}</td>
                  <td className={td}>
                    <OrderStatusPill status={o.status} />
                  </td>
                  <td className={`${td} text-right`}>{formatAED(o.quote.total)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <Empty>No orders yet.</Empty>
        )}
      </div>
    </div>
  );
}
