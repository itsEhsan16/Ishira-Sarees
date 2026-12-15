"use client";

import Image from "@/components/ui/SmartImage";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import type { Category, Product } from "@/lib/data/types";
import { deleteProduct, saveProduct } from "@/app/actions/admin";
import type { FormState } from "@/app/actions/account";
import FormError from "@/components/account/FormError";
import { darkBtn, smallBtn } from "./ui";

const input = "w-full rounded-lg border border-ink/20 bg-bg px-3 py-2 text-[14px] text-ink aria-invalid:border-oxblood";
const label = "flex flex-col gap-1 text-[12px] text-muted";

/** Uploads one photo and returns its URL. */
async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.set("file", file);
  const r = await fetch("/api/admin/upload", { method: "POST", body });
  const j = (await r.json().catch(() => ({ ok: false, error: "Upload failed." }))) as { ok: boolean; url?: string; error?: string };
  if (!j.ok || !j.url) throw new Error(j.error ?? "Upload failed.");
  return j.url;
}

function PhotoField({ name, label: text, value, onChange, required }: { name: string; label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[12px] text-muted">{text}</span>
      <div className="flex items-start gap-3">
        <span className="relative h-24 w-[76px] shrink-0 overflow-hidden rounded-md bg-sand">
          {value && <Image src={value} alt="" fill sizes="76px" className="object-cover" />}
        </span>
        <div className="flex flex-1 flex-col gap-2">
          <input name={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or upload" className={input} required={required} />
          <div className="flex gap-2">
            <button type="button" className={smallBtn} disabled={busy} onClick={() => ref.current?.click()}>
              {busy ? "Uploading…" : "Upload photo"}
            </button>
            {value && !required && (
              <button type="button" className={smallBtn} onClick={() => onChange("")}>
                Remove
              </button>
            )}
          </div>
          {error && <span className="text-[12px] text-oxblood">{error}</span>}
          <input
            ref={ref}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setBusy(true);
              setError("");
              try {
                onChange(await upload(file));
              } catch (err) {
                setError(err instanceof Error ? err.message : "Upload failed.");
              } finally {
                setBusy(false);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Create or edit a saree. Every field from the spec, in plain groups. */
export default function ProductForm({ product: p, categories }: { product: Product | null; categories: Category[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, null);
  const router = useRouter();
  const [image, setImage] = useState(p?.image ?? "");
  const [hover, setHover] = useState(p?.hoverImage ?? "");
  const [gallery, setGallery] = useState((p?.gallery ?? []).map((g) => `${g.src} | ${g.alt}`).join("\n"));
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState("");
  const f = state?.fields ?? {};

  useEffect(() => {
    if (state?.ok && state.next && !p) router.replace(state.next);
    else if (state?.ok) router.refresh();
  }, [state, p, router]);

  return (
    <form action={action} className="flex flex-col gap-6">
      {p && <input type="hidden" name="id" value={p.id} />}
      <FormError state={state} />
      {state?.ok && (
        <p role="status" className="rounded-lg bg-primary/8 px-4 py-2 text-[13px] text-primary">
          Saved. The shop shows the change now.
        </p>
      )}

      <section className="grid gap-4 rounded-2xl border border-ink/12 bg-white/60 p-5 md:grid-cols-2">
        <h2 className="t-label text-gold md:col-span-2">Basics</h2>
        <label className={label}>
          Name
          <input name="name" defaultValue={p?.name} required className={input} aria-invalid={!!f.name} />
        </label>
        <label className={label}>
          Web address (e.g. arakku-peacock)
          <input name="slug" defaultValue={p?.slug} placeholder="Made from the name if empty" className={input} aria-invalid={!!f.slug} />
        </label>
        <label className={label}>
          Card line (colour · border)
          <input name="detail" defaultValue={p?.detail} required className={input} aria-invalid={!!f.detail} />
        </label>
        <label className={label}>
          Subtitle on the saree page
          <input name="tagline" defaultValue={p?.tagline} className={input} />
        </label>
        <label className={`${label} md:col-span-2`}>
          Short description
          <textarea name="description" defaultValue={p?.description} rows={3} required className={`${input} resize-y`} aria-invalid={!!f.description} />
        </label>
        <label className={`${label} md:col-span-2`}>
          The story (optional, shown as its own section)
          <textarea name="story" defaultValue={p?.story} rows={4} className={`${input} resize-y`} />
        </label>
      </section>

      <section className="grid gap-4 rounded-2xl border border-ink/12 bg-white/60 p-5 md:grid-cols-4">
        <h2 className="t-label text-gold md:col-span-4">Price and stock</h2>
        <label className={label}>
          Price (AED, VAT included)
          <input name="priceAed" type="number" min={1} step={1} defaultValue={p?.priceAed} required className={input} aria-invalid={!!f.priceAed} />
        </label>
        <label className={label}>
          Stock
          <input name="stock" type="number" min={0} step={1} defaultValue={p?.stock ?? 1} required className={input} aria-invalid={!!f.stock} />
        </label>
        <label className={label}>
          Warn when stock falls below
          <input name="lowStockThreshold" type="number" min={0} step={1} defaultValue={p?.lowStockThreshold ?? 1} className={input} />
        </label>
        <label className={label}>
          Label on the photo (optional)
          <input name="tag" defaultValue={p?.tag} placeholder="New, Bridal…" maxLength={24} className={input} />
        </label>
        <label className={label}>
          Status
          <select name="status" defaultValue={p?.status ?? "draft"} className={input}>
            <option value="active">On sale</option>
            <option value="draft">Draft (hidden)</option>
            <option value="archived">Archived (hidden)</option>
          </select>
        </label>
        <label className={label}>
          Order in lists (lower comes first)
          <input name="rank" type="number" min={0} defaultValue={p?.rank ?? 100} className={input} />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-[13px] text-ink md:col-span-2">
          <input type="checkbox" name="isFeatured" defaultChecked={p?.isFeatured} className="size-4" />
          Show in the homepage best sellers
        </label>
      </section>

      <section className="grid gap-5 rounded-2xl border border-ink/12 bg-white/60 p-5 md:grid-cols-2">
        <h2 className="t-label text-gold md:col-span-2">Photos</h2>
        <PhotoField name="image" label="Main photo" value={image} onChange={setImage} required />
        <PhotoField name="hoverImage" label="Second photo (shown on hover)" value={hover} onChange={setHover} />
        <div className="flex flex-col gap-2 md:col-span-2">
          <label className={label}>
            Gallery on the saree page: one photo per line, as “address | description”
            <textarea name="gallery" value={gallery} onChange={(e) => setGallery(e.target.value)} rows={4} className={`${input} resize-y font-mono text-[12px]`} />
          </label>
          <label className={`${smallBtn} cursor-pointer self-start`}>
            {galleryBusy ? "Uploading…" : "Upload gallery photos"}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={async (e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                if (!files.length) return;
                setGalleryBusy(true);
                try {
                  const urls = await Promise.all(files.map(upload));
                  setGallery((g) => [g.trim(), ...urls.map((u) => `${u} | `)].filter(Boolean).join("\n"));
                } catch {
                  /* the field shows what uploaded */
                } finally {
                  setGalleryBusy(false);
                }
              }}
            />
          </label>
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-ink/12 bg-white/60 p-5 md:grid-cols-3">
        <h2 className="t-label text-gold md:col-span-3">Collections and filters</h2>
        <fieldset className="flex flex-wrap gap-3 md:col-span-3">
          <legend className="mb-2 text-[12px] text-muted">Collections</legend>
          {categories.map((c) => (
            <label key={c.id} className="flex items-center gap-2 rounded-full border border-ink/20 px-3 py-1.5 text-[13px] text-ink">
              <input type="checkbox" name="categories" value={c.id} defaultChecked={p?.categories.includes(c.id)} />
              {c.label}
            </label>
          ))}
        </fieldset>
        <label className={label}>
          Colour (filter)
          <input name="colour" defaultValue={p?.colour} placeholder="Red" className={input} />
        </label>
        <label className={label}>
          Colour name shown
          <input name="colourName" defaultValue={p?.colourName} placeholder="Arakku red" className={input} />
        </label>
        <label className={label}>
          Motif (filter)
          <input name="motif" defaultValue={p?.motif} placeholder="Peacock" className={input} />
        </label>
        <label className={label}>
          Weave (filter)
          <input name="weave" defaultValue={p?.weave} placeholder="Korvai" className={input} />
        </label>
        <label className={`${label} md:col-span-2`}>
          Occasions (comma separated)
          <input name="occasion" defaultValue={p?.occasion.join(", ")} placeholder="Wedding, Festive" className={input} />
        </label>
        <label className={`${label} md:col-span-3`}>
          Details table: one per line, as “label: value”
          <textarea
            name="specs"
            defaultValue={p?.specs.map((s) => `${s.label}: ${s.value}`).join("\n")}
            rows={5}
            placeholder={"Fabric: Pure mulberry silk\nZari: Silver, gold plated\nLength: 6.3 m with blouse"}
            className={`${input} resize-y`}
          />
        </label>
      </section>

      <section className="grid gap-4 rounded-2xl border border-ink/12 bg-white/60 p-5 md:grid-cols-2">
        <h2 className="t-label text-gold md:col-span-2">Search engines (optional)</h2>
        <label className={label}>
          Page title
          <input name="seoTitle" defaultValue={p?.seoTitle} maxLength={70} className={input} />
        </label>
        <label className={label}>
          Description
          <input name="seoDescription" defaultValue={p?.seoDescription} maxLength={170} className={input} />
        </label>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={`${darkBtn} px-6 py-2.5 text-[14px]`}>
          {pending ? "Saving…" : p ? "Save changes" : "Add saree"}
        </button>
        {p?.status === "active" && (
          <a href={`/products/${p.slug}`} target="_blank" rel="noreferrer" className="text-[13px] underline underline-offset-4">
            View in shop
          </a>
        )}
        {p && (
          <button
            type="button"
            disabled={deleting}
            className="ml-auto text-[13px] text-oxblood underline underline-offset-4"
            onClick={() => {
              if (!confirm(`Delete ${p.name}? This can't be undone. (Sarees with orders can only be archived.)`)) return;
              startDelete(async () => {
                const r = await deleteProduct(p.id);
                if (r.ok) router.replace("/admin/products");
                else setDeleteError(r.error ?? "Couldn't delete.");
              });
            }}
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        )}
      </div>
      {deleteError && <p className="text-[13px] text-oxblood">{deleteError}</p>}
    </form>
  );
}
