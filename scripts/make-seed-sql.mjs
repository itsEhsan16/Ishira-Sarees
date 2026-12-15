// Writes supabase/seed.sql from the seed data in src/lib/data/seed.ts, so the
// Supabase store starts with the same sarees, collections and settings.
//
//   node --experimental-strip-types scripts/make-seed-sql.mjs
//
// Node runs the TypeScript files directly; a small resolve hook below maps
// "@/..." to src/ and adds the ".ts" the imports leave out.

import { register } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = pathToFileURL(path.join(root, "src") + path.sep).href;

const hooks = `
const SRC = ${JSON.stringify(src)};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith("@/")) spec = SRC + spec.slice(2);
  const local = spec.startsWith(".") || spec.startsWith("file:");
  if (local && !/\\.[cm]?[jt]sx?$/.test(spec)) {
    try {
      return await next(spec + ".ts", ctx);
    } catch {}
  }
  return next(spec, ctx);
}
`;
register(`data:text/javascript,${encodeURIComponent(hooks)}`);

const seed = await import(pathToFileURL(path.join(root, "src/lib/data/seed.ts")).href);

// --- SQL helpers ---

const text = (v) => (v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const num = (v) => (v == null ? "null" : String(Number(v)));
const bool = (v) => (v ? "true" : "false");
const json = (v) => `${text(JSON.stringify(v ?? null))}::jsonb`;
const arr = (v) => (v && v.length ? `array[${v.map(text).join(", ")}]::text[]` : "'{}'::text[]");

function insert(table, cols, rows, conflict) {
  if (!rows.length) return "";
  const values = rows.map((r) => `  (${r.join(", ")})`).join(",\n");
  return `insert into public.${table} (${cols.join(", ")}) values\n${values}\non conflict ${conflict};\n`;
}

const categories = seed.seedCategoriesList();
const products = seed.seedProducts();
const settings = seed.seedSettings();
const coupons = seed.seedCoupons();

const out = [
  "-- First data for a new Ishira store. Made by scripts/make-seed-sql.mjs from",
  "-- src/lib/data/seed.ts; run it again after changing the seed. Safe to run twice:",
  "-- rows that already exist are left alone.",
  "",
  insert(
    "categories",
    ["id", "label", "description", "sort_order"],
    categories.map((c) => [text(c.id), text(c.label), text(c.description), num(c.sortOrder)]),
    "(id) do nothing",
  ),
  insert(
    "products",
    [
      "id", "slug", "name", "detail", "tagline", "description", "story", "price_aed", "tag", "image",
      "hover_image", "image_position", "gallery", "categories", "colour", "colour_name", "motif", "occasion",
      "weave", "specs", "stock", "low_stock_threshold", "sold_count", "status", "is_featured", "rank",
      "seo_title", "seo_description", "created_at", "updated_at",
    ],
    products.map((p) => [
      text(p.id), text(p.slug), text(p.name), text(p.detail), text(p.tagline), text(p.description), text(p.story),
      num(p.priceAed), text(p.tag), text(p.image), text(p.hoverImage), text(p.imagePosition), json(p.gallery),
      arr(p.categories), text(p.colour), text(p.colourName), text(p.motif), arr(p.occasion), text(p.weave),
      json(p.specs), num(p.stock), num(p.lowStockThreshold), num(p.soldCount), text(p.status), bool(p.isFeatured),
      num(p.rank), text(p.seoTitle), text(p.seoDescription), text(p.createdAt), text(p.updatedAt),
    ]),
    "(id) do nothing",
  ),
  insert("settings", ["id", "data"], [["1", json(settings)]], "(id) do nothing"),
  insert(
    "coupons",
    ["id", "code", "type", "value", "active", "starts_at", "expires_at", "min_order_aed", "usage_limit", "used_count", "created_at"],
    coupons.map((c) => [
      text(c.id), text(c.code), text(c.type), num(c.value), bool(c.active), text(c.startsAt), text(c.expiresAt),
      num(c.minOrderAed), num(c.usageLimit), num(c.usedCount), text(c.createdAt),
    ]),
    "(id) do nothing",
  ),
].join("\n");

const file = path.join(root, "supabase", "seed.sql");
writeFileSync(file, out, "utf8");
console.log(`Wrote ${path.relative(root, file)}: ${categories.length} collections, ${products.length} sarees, ${coupons.length} codes.`);
