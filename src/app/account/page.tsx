import type { Metadata } from "next";
import Link from "next/link";
import AccountShell from "@/components/account/AccountShell";
import OrderStatusPill from "@/components/account/OrderStatus";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Your account | Ishira", robots: { index: false } };

export default function AccountPage() {
  return (
    <AccountShell title="Your account" active="/account">
      <Overview />
    </AccountShell>
  );
}

async function Overview() {
  const user = await requireUser("/account");
  const [orders, addresses, wishlist] = await Promise.all([db.orders.listForCustomer(user.id), db.addresses.list(user.id), db.wishlist.get(user.id)]);
  const recent = orders.slice(0, 3);
  const home = addresses.find((a) => a.isDefault) ?? addresses[0];
  return (
    <div className="flex flex-col gap-10">
      <p className="font-serif text-[clamp(26px,2.3vw,34px)] italic leading-[1.15] text-primary">Hello, {user.firstName}</p>

      <section aria-labelledby="recent-orders" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="recent-orders" className="font-serif text-[24px] leading-[1.2] text-ink">
            Recent orders
          </h2>
          {orders.length > 3 && (
            <Link href="/account/orders" className="t-ui link-u">
              All orders
            </Link>
          )}
        </div>
        {recent.length ? (
          <ul className="flex flex-col divide-y divide-ink/10 rounded-2xl border border-ink/12">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/account/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-sand/30">
                  <span className="t-ui text-ink">{o.number}</span>
                  <span className="t-ui text-muted">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                  <OrderStatusPill status={o.status} />
                  <span className="t-ui text-ink">{formatAED(o.quote.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="t-body-m text-muted">
            No orders yet.{" "}
            <Link href="/shop" className="text-ink underline underline-offset-4">
              Shop sarees
            </Link>
          </p>
        )}
      </section>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card title="Wishlist" href="/account/wishlist" body={`${wishlist.length} saved ${wishlist.length === 1 ? "saree" : "sarees"}`} />
        <Card
          title="Address"
          href="/account/addresses"
          body={home ? [home.building, home.area, home.emirate].filter(Boolean).join(", ") : "No address saved yet"}
        />
        <Card title="Profile" href="/account/profile" body={user.email} />
      </div>
    </div>
  );
}

function Card({ title, body, href }: { title: string; body: string; href: string }) {
  return (
    <Link href={href} className="flex flex-col gap-2 rounded-2xl border border-ink/12 p-5 transition-colors hover:border-ink/30">
      <span className="t-label text-gold">{title}</span>
      <span className="t-body-m break-words text-ink">{body}</span>
    </Link>
  );
}
