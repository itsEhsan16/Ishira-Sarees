import type { Metadata } from "next";
import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { AdminTitle, Empty, Table, Tabs, darkBtn, td, th } from "@/components/admin/ui";
import { FeaturedToggle, StockInput } from "@/components/admin/ProductQuick";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";
import { formatAED } from "@/lib/format";

export const metadata: Metadata = { title: "Sarees" };

export default function AdminProducts(props: PageProps<"/admin/products">) {
  return <Products searchParams={props.searchParams} />;
}

async function Products({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && ["active", "draft", "archived", "soldout"].includes(sp.status) ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const [all, categories] = await Promise.all([db.products.list(), db.categories.list()]);
  const products = all
    .filter((p) => (status === "all" ? true : status === "soldout" ? p.stock === 0 && p.status === "active" : p.status === status))
    .filter((p) => !q || `${p.name} ${p.detail} ${p.slug}`.toLowerCase().includes(q));
  const href = (s: string) => `/admin/products?status=${s}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  const catName = (id: string) => categories.find((c) => c.id === id)?.label ?? id;

  return (
    <div>
      <AdminTitle
        title="Sarees"
        sub="Change stock in the list (press Enter or click away to save). The switch shows a saree in the homepage best sellers."
        action={
          <Link href="/admin/products/new" className={darkBtn}>
            Add a saree
          </Link>
        }
      />
      <Tabs
        active={href(status)}
        items={[
          { label: "All", href: href("all"), count: all.length },
          { label: "On sale", href: href("active"), count: all.filter((p) => p.status === "active").length },
          { label: "Sold out", href: href("soldout"), count: all.filter((p) => p.status === "active" && p.stock === 0).length },
          { label: "Drafts", href: href("draft"), count: all.filter((p) => p.status === "draft").length },
          { label: "Archived", href: href("archived"), count: all.filter((p) => p.status === "archived").length },
        ]}
      />
      <form action="/admin/products" className="mb-5 flex gap-3">
        <input type="hidden" name="status" value={status} />
        <input name="q" defaultValue={q} placeholder="Search sarees" className="w-[260px] rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink" />
        <button className="rounded-full bg-ink px-4 py-2 text-[13px] text-bg">Search</button>
      </form>
      {products.length ? (
        <Table>
          <thead>
            <tr>
              <th className={th}>Saree</th>
              <th className={th}>Collections</th>
              <th className={th}>Price</th>
              <th className={th}>Stock</th>
              <th className={th}>Sold</th>
              <th className={th}>Featured</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td className={td}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-sand">
                      <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="flex flex-col">
                      <span className="underline-offset-4 hover:underline">{p.name}</span>
                      <span className="text-[12px] text-muted">{p.detail}</span>
                    </span>
                  </Link>
                </td>
                <td className={`${td} text-[13px] text-muted`}>{p.categories.map(catName).join(", ") || "None"}</td>
                <td className={td}>{formatAED(p.priceAed)}</td>
                <td className={td}>
                  <StockInput id={p.id} stock={p.stock} />
                </td>
                <td className={td}>{p.soldCount}</td>
                <td className={td}>
                  <FeaturedToggle id={p.id} on={p.isFeatured} />
                </td>
                <td className={`${td} text-[13px]`}>{p.status === "active" ? "On sale" : p.status === "draft" ? "Draft" : "Archived"}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : (
        <Empty>No sarees match.</Empty>
      )}
    </div>
  );
}
