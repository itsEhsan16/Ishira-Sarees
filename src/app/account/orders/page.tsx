import type { Metadata } from "next";
import Link from "next/link";
import AccountShell from "@/components/account/AccountShell";
import OrderStatusPill from "@/components/account/OrderStatus";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Your orders | Ishira", robots: { index: false } };

export default function OrdersPage() {
  return (
    <AccountShell title="Orders" active="/account/orders">
      <OrderList />
    </AccountShell>
  );
}

async function OrderList() {
  const user = await requireUser("/account/orders");
  const orders = (await db.orders.listForCustomer(user.id)).filter((o) => o.status !== "pending");
  if (!orders.length) {
    return (
      <p className="t-body-m text-muted">
        You haven&apos;t ordered yet.{" "}
        <Link href="/shop" className="text-ink underline underline-offset-4">
          Shop sarees
        </Link>
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-4">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/account/orders/${o.id}`} className="flex flex-col gap-3 rounded-2xl border border-ink/12 p-5 transition-colors hover:border-ink/30 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <span className="t-ui text-ink">{o.number}</span>
              <span className="text-[13px] text-muted">
                {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · {o.lines.map((l) => l.name).join(", ")}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <OrderStatusPill status={o.status} />
              <span className="t-ui text-ink">{formatAED(o.quote.total)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
