import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

export const UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
export const MAX_UPLOAD = 8 * 1024 * 1024;

/**
 * Saves a product photo and returns its public URL. Local mode keeps files in
 * .data/uploads (served by /api/uploads); with Supabase they go to the
 * "products" Storage bucket.
 */
export async function saveImage(file: File): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const ext = TYPES[file.type];
  if (!ext) return { ok: false, error: "Use a JPG, PNG, WebP or AVIF image." };
  if (file.size > MAX_UPLOAD) return { ok: false, error: "Images must be under 8 MB." };
  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
    const { error } = await sb.storage.from("products").upload(name, bytes, { contentType: file.type, cacheControl: "31536000" });
    if (error) return { ok: false, error: error.message };
    return { ok: true, url: sb.storage.from("products").getPublicUrl(name).data.publicUrl };
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return { ok: true, url: `/api/uploads/${name}` };
}
