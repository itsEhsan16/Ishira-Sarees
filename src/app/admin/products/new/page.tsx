import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Add a saree" };

export default function NewProduct() {
  return <New />;
}

async function New() {
  await requireAdmin();
  const categories = await db.categories.list();
  return (
    <div>
      <Link href="/admin/products" className="text-[13px] underline underline-offset-4">
        ← Sarees
      </Link>
      <div className="mt-4">
        <AdminTitle title="Add a saree" sub="New sarees start as drafts. Set the status to “On sale” when it's ready." />
      </div>
      <ProductForm product={null} categories={categories} />
    </div>
  );
}
