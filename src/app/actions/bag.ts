"use server";

import { z } from "zod";
import { db } from "@/lib/data";
import { getUser } from "@/lib/auth";
import { bagItems, slugList } from "@/lib/schemas";
import { resolveCode, type CodeResult } from "@/lib/pricing";
import type { BagItem } from "@/lib/data/types";
import { itemKey } from "@/content/bag";

const payload = z.object({ items: bagItems, wishlist: slugList });

export type SyncResult = { signedIn: false } | { signedIn: true; items: BagItem[]; wishlist: string[] };

/**
 * Called when the site loads (and right after sign-in). For a signed-in
 * customer, the bag saved on this browser merges into their saved bag and the
 * merged bag comes back. Guests keep their bag in the browser only.
 */
export async function syncBag(input: { items: BagItem[]; wishlist: string[] }): Promise<SyncResult> {
  const user = await getUser();
  if (!user) return { signedIn: false };
  const parsed = payload.safeParse(input);
  const local = parsed.success ? parsed.data : { items: [], wishlist: [] };
  const [savedItems, savedWishlist] = await Promise.all([db.carts.get(user.id), db.wishlist.get(user.id)]);

  const merged = new Map<string, BagItem>();
  for (const i of [...savedItems, ...local.items]) merged.set(itemKey(i), i);
  const items = [...merged.values()];
  const wishlist = [...new Set([...savedWishlist, ...local.wishlist])];

  await Promise.all([db.carts.set(user.id, items), db.wishlist.set(user.id, wishlist)]);
  return { signedIn: true, items, wishlist };
}

/** Saves the bag and wishlist for a signed-in customer after every change. */
export async function saveBag(input: { items: BagItem[]; wishlist: string[] }): Promise<void> {
  const user = await getUser();
  if (!user) return;
  const parsed = payload.safeParse(input);
  if (!parsed.success) return;
  await Promise.all([db.carts.set(user.id, parsed.data.items), db.wishlist.set(user.id, parsed.data.wishlist)]);
}

/** Checks a discount or gift card code typed in the bag or at checkout. */
export async function checkCode(code: string, sareeSubtotal: number): Promise<CodeResult> {
  const c = z.string().max(40).safeParse(code);
  const s = z.number().min(0).max(10_000_000).safeParse(sareeSubtotal);
  if (!c.success || !s.success) return { ok: false, error: "That code isn't valid." };
  return resolveCode(c.data, s.data);
}
