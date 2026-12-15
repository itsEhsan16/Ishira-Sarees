import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle } from "@/components/admin/ui";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Edit saree" };

export default function EditProduct(props: PageProps<"/admin/products/[id]">) {
  return <Edit params={props.params} />;
}

async function Edit({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([db.products.get(id), db.categories.list()]);
  if (!product) notFound();
  return (
    <div>
      <Link href="/admin/products" className="text-[13px] underline underline-offset-4">
        ← Sarees
      </Link>
      <div className="mt-4">
        <AdminTitle title={product.name} sub={`${product.soldCount} sold · added ${new Date(product.createdAt).toLocaleDateString("en-GB")}`} />
      </div>
      <ProductForm key={product.updatedAt} product={product} categories={categories} />
    </div>
  );
}
