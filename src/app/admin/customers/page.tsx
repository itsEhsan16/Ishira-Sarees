import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, Empty, Table, td, th, shortDate } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";
import { PAID_STATUS } from "@/lib/order-flow";

export const metadata: Metadata = { title: "Customers" };

export default function AdminCustomers(props: PageProps<"/admin/customers">) {
  return <Customers searchParams={props.searchParams} />;
}

async function Customers({ searchParams }: { searchParams: PageProps<"/admin/customers">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const [customers, orders] = await Promise.all([db.customers.list(), db.orders.list({ status: "all" })]);
  const paid = orders.filter((o) => PAID_STATUS.includes(o.status));
  const rows = customers
    .filter((c) => !q || `${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(q))
    .map((c) => {
      const mine = paid.filter((o) => o.customerId === c.id);
      return { c, count: mine.length, spent: mine.reduce((s, o) => s + o.quote.total, 0), last: mine[0]?.createdAt };
    })
    .sort((a, b) => b.spent - a.spent || b.c.createdAt.localeCompare(a.c.createdAt));
  const guestEmails = new Set(paid.filter((o) => !o.customerId).map((o) => o.email));

  return (
    <div>
      <AdminTitle title="Customers" sub={`${customers.length} accounts · ${guestEmails.size} guest buyers without an account`} />
      <form action="/admin/customers" className="mb-5 flex gap-3">
        <input name="q" defaultValue={q} placeholder="Name or email" className="w-[260px] rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink" />
        <button className="rounded-full bg-ink px-4 py-2 text-[13px] text-bg">Search</button>
      </form>
      {rows.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Customer</th>
              <th className={th}>Joined</th>
              <th className={th}>Orders</th>
              <th className={th}>Spent</th>
              <th className={th}>Last order</th>
              <th className={th}>Emails</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, count, spent, last }) => (
              <tr key={c.id}>
                <td className={td}>
                  {c.firstName} {c.lastName}
                  {c.isAdmin && <span className="ml-2 rounded-full bg-gold/25 px-2 py-0.5 text-[11px]">Admin</span>}
                  <span className="block text-[12px] text-muted">
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                    {c.phone && ` · ${c.phone}`}
                  </span>
                </td>
                <td className={td}>{shortDate(c.createdAt)}</td>
                <td className={td}>
                  {count ? (
                    <Link href={`/admin/orders?q=${encodeURIComponent(c.email)}`} className="underline underline-offset-4">
                      {count}
                    </Link>
                  ) : (
                    0
                  )}
                </td>
                <td className={td}>{formatAED(spent)}</td>
                <td className={td}>{last ? shortDate(last) : "—"}</td>
                <td className={`${td} text-[13px]`}>{c.newsletter ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No customers yet.</Empty>
      )}
    </div>
  );
}
