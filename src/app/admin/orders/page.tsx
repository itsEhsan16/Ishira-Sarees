import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Empty, Table, Tabs, td, th, shortDate } from "@/components/admin/ui";
import OrderStatusPill from "@/components/account/OrderStatus";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import type { OrderStatus } from "@/lib/data/types";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };

const STATUSES: { id: OrderStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "processing", label: "Packing" },
  { id: "shipped", label: "Shipped" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
  { id: "refunded", label: "Refunded" },
  { id: "pending", label: "Not paid" },
];

export default function AdminOrders(props: PageProps<"/admin/orders">) {
  return <Orders searchParams={props.searchParams} />;
}

async function Orders({ searchParams }: { searchParams: PageProps<"/admin/orders">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = (STATUSES.find((s) => s.id === sp.status)?.id ?? "all") as OrderStatus | "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const from = typeof sp.from === "string" ? sp.from : "";
  const to = typeof sp.to === "string" ? sp.to : "";
  const all = await db.orders.list({ status: "all" });
  const orders = await db.orders.list({ status, q, from: from || undefined, to: to || undefined });
  const shown = status === "all" ? orders.filter((o) => o.status !== "pending") : orders;
  const qs = (s: string) => `/admin/orders?status=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <div>
      <AdminTitle title="Orders" sub={status === "all" ? "Unpaid checkouts are under “Not paid”." : undefined} />
      <Tabs
        active={qs(status)}
        items={STATUSES.map((s) => ({ label: s.label, href: qs(s.id), count: s.id === "all" ? all.filter((o) => o.status !== "pending").length : all.filter((o) => o.status === s.id).length }))}
      />
      <form className="mb-5 flex flex-wrap items-end gap-3" action="/admin/orders">
        <input type="hidden" name="status" value={status} />
        <label className="flex flex-col gap-1 text-[12px] text-muted">
          Search
          <input name="q" defaultValue={q} placeholder="Order number, name or email" className="w-[260px] rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-muted">
          From
          <input type="date" name="from" defaultValue={from} className="rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink" />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-muted">
          To
          <input type="date" name="to" defaultValue={to} className="rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink" />
        </label>
        <button className="rounded-full bg-ink px-4 py-2 text-[13px] text-bg">Filter</button>
        {(q || from || to) && (
          <Link href={qs(status)} className="py-2 text-[13px] underline underline-offset-4">
            Clear
          </Link>
        )}
      </form>
      {shown.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Order</th>
              <th className={th}>Date</th>
              <th className={th}>Customer</th>
              <th className={th}>Items</th>
              <th className={th}>Delivery</th>
              <th className={th}>Status</th>
              <th className={`${th} text-right`}>Total</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id}>
                <td className={td}>
                  <Link href={`/admin/orders/${o.id}`} className="underline underline-offset-4">
                    {o.number}
                  </Link>
                </td>
                <td className={td}>{shortDate(o.createdAt)}</td>
                <td className={td}>
                  {o.firstName} {o.lastName}
                  <span className="block text-[12px] text-muted">{o.email}</span>
                </td>
                <td className={td}>{o.lines.length}</td>
                <td className={td}>{o.lines.some((l) => l.kind === "saree") ? (o.delivery === "same-day" ? "Same-day" : o.address.emirate) : "Email"}</td>
                <td className={td}>
                  <OrderStatusPill status={o.status} />
                </td>
                <td className={`${td} text-right`}>{formatAED(o.quote.total)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No orders match.</Empty>
      )}
    </div>
  );
}
