import type { Metadata } from "next";
import { AdminTitle, Panel } from "@/components/admin/ui";
import SimpleForm, { adminInput, adminLabel } from "@/components/admin/SimpleForm";
import ActionButton from "@/components/admin/ActionButton";
import { deleteCategory, saveCategory } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/data";

export const metadata: Metadata = { title: "Collections" };

export default function AdminCollections() {
  return <Collections />;
}

async function Collections() {
  await requireAdmin();
  const [categories, products] = await Promise.all([db.categories.list(), db.products.list()]);
  return (
    <div className="flex flex-col gap-6">
      <AdminTitle title="Collections" sub="The tabs in the shop. Add sarees to a collection from each saree's page." />
      <div className="grid gap-4 lg:grid-cols-2">
        {categories.map((c) => (
          <Panel
            key={c.id}
            title={`${c.label} · ${products.filter((p) => p.categories.includes(c.id)).length} sarees`}
            action={
              <ActionButton run={() => deleteCategory(c.id)} confirmText={`Delete the ${c.label} collection?`} className="text-[12px] text-oxblood underline">
                Delete
              </ActionButton>
            }
          >
            <SimpleForm action={saveCategory}>
              <input type="hidden" name="id" value={c.id} />
              <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
                <label className={adminLabel}>
                  Name
                  <input name="label" defaultValue={c.label} required className={adminInput} />
                </label>
                <label className={adminLabel}>
                  Order
                  <input name="sortOrder" type="number" min={0} defaultValue={c.sortOrder} className={adminInput} />
                </label>
              </div>
              <label className={adminLabel}>
                Description
                <textarea name="description" defaultValue={c.description} rows={2} className={adminInput} />
              </label>
            </SimpleForm>
          </Panel>
        ))}
      </div>
      <Panel title="New collection" className="max-w-[640px]">
        <SimpleForm action={saveCategory} submit="Add collection" resetOnSave>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px]">
            <label className={adminLabel}>
              Name
              <input name="label" required className={adminInput} />
            </label>
            <label className={adminLabel}>
              Short id (used in links)
              <input name="id" placeholder="Made from the name" className={adminInput} />
            </label>
            <label className={adminLabel}>
              Order
              <input name="sortOrder" type="number" min={0} defaultValue={categories.length * 10} className={adminInput} />
            </label>
          </div>
          <label className={adminLabel}>
            Description
            <textarea name="description" rows={2} className={adminInput} />
          </label>
        </SimpleForm>
      </Panel>
    </div>
  );
}
