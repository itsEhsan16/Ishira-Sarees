"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { fieldErrors } from "@/lib/schemas";
import { siteOrigin } from "@/lib/site";
import { sendEmail } from "@/lib/email";
import { bookingConfirmed, orderConfirmation, orderShipped, orderUpdate } from "@/lib/email/templates";
import { sendGiftCard } from "@/lib/orders";
import type { Booking, ContactMessage, OrderStatus, Product } from "@/lib/data/types";
import { NEXT_STATUS, PAID_STATUS } from "@/lib/order-flow";
import type { FormState } from "./account";

/*
 * Every admin change goes through here. Each action checks the admin first
 * (never trust that the page did), then refreshes the storefront caches it
 * touches so the shop shows the change at once.
 */

const refreshProducts = () => updateTag("products");

/* ---------- Products ---------- */

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");

const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

const productInput = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Add a name.").max(80),
  slug: z
    .string()
    .trim()
    .min(1, "Add a web address.")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes only."),
  detail: z.string().trim().min(1, "Add the card line.").max(120),
  tagline: z.string().trim().max(160),
  description: z.string().trim().min(1, "Add a short description.").max(600),
  story: z.string().trim().max(4000),
  priceAed: z.coerce.number().int("Use whole dirhams.").min(1, "Add a price.").max(1_000_000),
  tag: z.string().trim().max(24),
  image: z.string().trim().min(1, "Add a main photo."),
  hoverImage: z.string().trim(),
  gallery: z.array(z.object({ src: z.string().min(1), alt: z.string().max(200) })).max(12),
  categories: z.array(z.string()).max(10),
  colour: z.string().trim().max(30),
  colourName: z.string().trim().max(40),
  motif: z.string().trim().max(30),
  occasion: z.array(z.string().trim().min(1)).max(10),
  weave: z.string().trim().max(30),
  specs: z.array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) })).max(20),
  stock: z.coerce.number().int().min(0, "Stock can't be below 0.").max(10_000),
  lowStockThreshold: z.coerce.number().int().min(0).max(1000),
  status: z.enum(["draft", "active", "archived"]),
  isFeatured: z.boolean(),
  rank: z.coerce.number().int().min(0).max(100_000),
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(170),
});

export async function saveProduct(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(f.get(k) ?? "");
  const gallery = lines(s("gallery")).map((l) => {
    const [src, ...alt] = l.split("|");
    return { src: src.trim(), alt: alt.join("|").trim() };
  });
  const specs = lines(s("specs"))
    .map((l) => {
      const [label, ...value] = l.split(":");
      return { label: label.trim(), value: value.join(":").trim() };
    })
    .filter((x) => x.label && x.value);
  const parsed = productInput.safeParse({
    id: s("id") || undefined,
    name: s("name"),
    slug: slugify(s("slug") || s("name")),
    detail: s("detail"),
    tagline: s("tagline"),
    description: s("description"),
    story: s("story"),
    priceAed: s("priceAed"),
    tag: s("tag"),
    image: s("image"),
    hoverImage: s("hoverImage"),
    gallery,
    categories: f.getAll("categories").map(String),
    colour: s("colour"),
    colourName: s("colourName"),
    motif: s("motif"),
    occasion: s("occasion").split(",").map((x) => x.trim()).filter(Boolean),
    weave: s("weave"),
    specs,
    stock: s("stock"),
    lowStockThreshold: s("lowStockThreshold"),
    status: s("status"),
    isFeatured: f.get("isFeatured") === "on",
    rank: s("rank") || "100",
    seoTitle: s("seoTitle"),
    seoDescription: s("seoDescription"),
  });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const v = parsed.data;

  const clash = (await db.products.list()).find((p) => p.slug === v.slug && p.id !== v.id);
  if (clash) return { error: "Another saree already uses that web address.", fields: { slug: "Choose a different web address." } };

  const existing = v.id ? await db.products.get(v.id) : null;
  const saved = await db.products.save({
    ...v,
    tag: v.tag || undefined,
    hoverImage: v.hoverImage || undefined,
    imagePosition: existing?.imagePosition,
    gallery: v.gallery.length ? v.gallery : [{ src: v.image, alt: v.name }],
    seoTitle: v.seoTitle || undefined,
    seoDescription: v.seoDescription || undefined,
  });
  refreshProducts();
  return { ok: true, message: "Saved.", next: `/admin/products/${saved.id}` };
}

/** Quick edits from the product list. */
export async function quickUpdateProduct(id: string, patch: Partial<Pick<Product, "stock" | "isFeatured" | "status" | "priceAed">>) {
  await requireAdmin();
  const p = await db.products.get(id);
  if (!p) return;
  const clean: typeof patch = {};
  if (patch.stock !== undefined) clean.stock = Math.max(0, Math.floor(patch.stock));
  if (patch.priceAed !== undefined && patch.priceAed > 0) clean.priceAed = Math.floor(patch.priceAed);
  if (patch.isFeatured !== undefined) clean.isFeatured = patch.isFeatured;
  if (patch.status) clean.status = patch.status;
  await db.products.save({ ...p, ...clean });
  refreshProducts();
}

export async function deleteProduct(id: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  try {
    await db.products.remove(id);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't delete." };
  }
  refreshProducts();
  return { ok: true };
}

/* ---------- Collections ---------- */

export async function saveCategory(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z
    .object({
      id: z
        .string()
        .trim()
        .min(1, "Add an id.")
        .max(40)
        .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes."),
      label: z.string().trim().min(1, "Add a name.").max(40),
      description: z.string().trim().max(300),
      sortOrder: z.coerce.number().int().min(0).max(1000),
    })
    .safeParse({ id: slugify(String(f.get("id") || f.get("label") || "")), label: f.get("label"), description: f.get("description") ?? "", sortOrder: f.get("sortOrder") || 0 });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  await db.categories.save(parsed.data);
  updateTag("categories");
  refreshProducts();
  return { ok: true, message: "Saved." };
}

export async function deleteCategory(id: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  const used = (await db.products.list()).filter((p) => p.categories.includes(id)).length;
  if (used) return { ok: false, error: `${used} ${used === 1 ? "saree is" : "sarees are"} still in this collection. Move them first.` };
  await db.categories.remove(id);
  updateTag("categories");
  return { ok: true };
}

/* ---------- Orders ---------- */

const NEXT = NEXT_STATUS;
const PAID = PAID_STATUS;

export async function updateOrder(_: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(f.get("id") ?? "");
  const order = await db.orders.get(id);
  if (!order) return { error: "Order not found." };
  const to = String(f.get("status") ?? order.status) as OrderStatus;
  const carrier = String(f.get("carrier") ?? "").trim().slice(0, 40);
  const trackingNumber = String(f.get("trackingNumber") ?? "").trim().slice(0, 60);
  const trackingUrl = String(f.get("trackingUrl") ?? "").trim().slice(0, 300);
  const notes = String(f.get("notes") ?? "").slice(0, 2000);
  const notify = f.get("notify") === "on";

  if (trackingUrl && !/^https?:\/\//.test(trackingUrl)) return { error: "The tracking link must start with https://", fields: { trackingUrl: "Start with https://" } };
  if (to !== order.status && !NEXT[order.status].includes(to)) return { error: `An order that is ${order.status} can't move to ${to}.` };
  if (to === "shipped" && !trackingNumber && order.lines.some((l) => l.kind === "saree")) {
    return { error: "Add the tracking number before marking it shipped.", fields: { trackingNumber: "Required to ship." } };
  }

  const now = new Date().toISOString();
  const patch: Parameters<typeof db.orders.update>[1] = { carrier, trackingNumber, trackingUrl, notes };
  if (to === "shipped" && !order.shippedAt) patch.shippedAt = now;
  if (to === "delivered" && !order.deliveredAt) patch.deliveredAt = now;
  if (to === "refunded") patch.paymentStatus = "refunded";
  if (to !== order.status) patch.status = to;

  const updated = await db.orders.update(
    id,
    patch,
    to !== order.status ? { from: order.status, to, note: String(f.get("note") ?? "").trim().slice(0, 200), by: admin.email } : undefined,
  );

  // A cancelled or refunded paid order puts its sarees back on sale.
  if (to !== order.status && (to === "cancelled" || to === "refunded") && PAID.includes(order.status)) {
    await db.orders.restock(id);
    refreshProducts();
  }

  if (notify && to !== order.status) {
    const origin = await siteOrigin();
    const mail = to === "shipped" ? orderShipped(updated, origin) : orderUpdate(updated, origin);
    await sendEmail({ to: updated.email, ...mail, kind: `order-${to}` });
  }
  refresh(); // show the new status and history on the page
  return { ok: true, message: to !== order.status ? `Marked ${to}.` : "Saved." };
}

export async function resendOrderEmail(id: string) {
  await requireAdmin();
  const o = await db.orders.get(id);
  if (!o || o.status === "pending") return;
  const origin = await siteOrigin();
  const mail = o.status === "shipped" ? orderShipped(o, origin) : orderConfirmation(o, origin);
  await sendEmail({ to: o.email, ...mail, kind: o.status === "shipped" ? "order-shipped" : "order-confirmation" });
}

/* ---------- Coupons and gift cards ---------- */

export async function saveCoupon(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(f.get(k) ?? "").trim();
  const parsed = z
    .object({
      id: z.string().optional(),
      code: z
        .string()
        .min(3, "Use at least 3 characters.")
        .max(30)
        .regex(/^[A-Z0-9-]+$/, "Use letters, numbers and dashes."),
      type: z.enum(["percent", "fixed"]),
      value: z.coerce.number().positive("Add a value."),
      active: z.boolean(),
      startsAt: z.string().nullable(),
      expiresAt: z.string().nullable(),
      minOrderAed: z.coerce.number().min(0),
      usageLimit: z.coerce.number().int().positive().nullable(),
    })
    .refine((v) => v.type !== "percent" || v.value <= 90, { path: ["value"], message: "A percentage can be at most 90." })
    .safeParse({
      id: s("id") || undefined,
      code: s("code").toUpperCase(),
      type: s("type"),
      value: s("value"),
      active: f.get("active") === "on",
      startsAt: s("startsAt") ? new Date(`${s("startsAt")}T00:00:00+04:00`).toISOString() : null,
      expiresAt: s("expiresAt") ? new Date(`${s("expiresAt")}T23:59:59+04:00`).toISOString() : null,
      minOrderAed: s("minOrderAed") || 0,
      usageLimit: s("usageLimit") || null,
    });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  const clash = await db.coupons.getByCode(parsed.data.code);
  if (clash && clash.id !== parsed.data.id) return { error: "That code already exists.", fields: { code: "Choose another code." } };
  await db.coupons.save(parsed.data);
  return { ok: true, message: "Saved." };
}

export async function deleteCoupon(id: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  try {
    await db.coupons.remove(id);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't delete." };
  }
}

export async function toggleCoupon(id: string, active: boolean) {
  await requireAdmin();
  const c = (await db.coupons.list()).find((x) => x.id === id);
  if (c) await db.coupons.save({ ...c, active });
}

export async function resendGiftCard(id: string) {
  await requireAdmin();
  const g = (await db.giftCards.list()).find((x) => x.id === id);
  if (g) await sendGiftCard(g, await siteOrigin());
}

/* ---------- Settings ---------- */

export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const s = (k: string) => String(f.get(k) ?? "").trim();
  const aed = z.coerce.number().int("Use whole dirhams.").min(0).max(100_000);
  const parsed = z
    .object({
      standardDeliveryAed: aed,
      sameDayAed: aed,
      giftBoxAed: aed,
      tailoringAed: aed,
      freeDeliveryOverAed: aed,
      defaultLowStock: z.coerce.number().int().min(0).max(1000),
      vatRate: z.coerce.number().min(0).max(30),
      contactEmail: z.string().trim().toLowerCase().email("Enter a valid email."),
      whatsapp: z.string().trim().max(30),
      seller: z.object({
        legalName: z.string().trim().min(1, "Add the company name.").max(120),
        address: z.string().trim().max(300),
        trn: z.string().trim().max(20),
        phone: z.string().trim().max(30),
        email: z.string().trim().toLowerCase().email("Enter a valid email."),
      }),
    })
    .safeParse({
      standardDeliveryAed: s("standardDeliveryAed"),
      sameDayAed: s("sameDayAed"),
      giftBoxAed: s("giftBoxAed"),
      tailoringAed: s("tailoringAed"),
      freeDeliveryOverAed: s("freeDeliveryOverAed"),
      defaultLowStock: s("defaultLowStock"),
      vatRate: s("vatRate"),
      contactEmail: s("contactEmail"),
      whatsapp: s("whatsapp"),
      seller: { legalName: s("legalName"), address: s("address"), trn: s("trn"), phone: s("phone"), email: s("sellerEmail") },
    });
  if (!parsed.success) return { error: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  await db.settings.save(parsed.data);
  updateTag("settings");
  return { ok: true, message: "Saved." };
}

/* ---------- Bookings, messages, subscribers ---------- */

export async function setBookingStatus(id: string, status: Booking["status"]) {
  await requireAdmin();
  const b = await db.bookings.update(id, { status });
  if (status === "confirmed" && b.email) {
    await sendEmail({ to: b.email, ...bookingConfirmed(b, await siteOrigin()), kind: "booking-confirmed" });
  }
}

export async function setMessageStatus(id: string, status: ContactMessage["status"]) {
  await requireAdmin();
  await db.messages.update(id, { status });
}

export async function removeSubscriber(id: string) {
  await requireAdmin();
  await db.subscribers.remove(id);
}
