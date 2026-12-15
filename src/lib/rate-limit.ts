import "server-only";
import { headers } from "next/headers";

// A small in-memory limit per visitor and action. It resets when the server
// restarts and isn't shared between servers: enough to stop casual abuse of
// the forms. (A shared limit, e.g. in the database, can replace it later.)
const g = globalThis as { __ishiraHits?: Map<string, number[]> };
const hits: Map<string, number[]> = (g.__ishiraHits ??= new Map<string, number[]>());

async function visitor() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

/** true when the visitor may go ahead; false when they've tried too often. */
export async function allow(action: string, max: number, windowMs: number) {
  const key = `${action}:${await visitor()}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}

export const TOO_MANY = "Too many tries. Please wait a few minutes and try again.";
