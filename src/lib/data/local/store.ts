import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type {
  Address,
  BagItem,
  Booking,
  Category,
  ContactMessage,
  Coupon,
  Customer,
  GiftCard,
  Order,
  OutboxEmail,
  Product,
  StoreSettings,
  Subscriber,
} from "../types";
import { seedCategoriesList, seedCoupons, seedProducts, seedSettings } from "../seed";

/*
 * A tiny JSON-file database for local use until Supabase is connected.
 * One file per table in .data/ (git-ignored). Every write runs through one
 * queue and lands with an atomic rename, so two requests can't corrupt a file.
 * Not for production: Vercel's file system is read-only and per-instance.
 */

export type StoredCustomer = Customer & { passwordHash: string };
export type Session = { id: string; customerId: string; expiresAt: string };
export type ResetToken = { token: string; customerId: string; expiresAt: string };

export type Tables = {
  products: Product[];
  categories: Category[];
  customers: StoredCustomer[];
  sessions: Session[];
  resetTokens: ResetToken[];
  addresses: Address[];
  wishlists: Record<string, string[]>;
  carts: Record<string, BagItem[]>;
  orders: Order[];
  coupons: Coupon[];
  giftCards: GiftCard[];
  settings: StoreSettings;
  bookings: Booking[];
  messages: ContactMessage[];
  subscribers: Subscriber[];
  outbox: OutboxEmail[];
  counters: { order: number; invoice: number };
  stripeEvents: { id: string; type: string; at: string }[];
};

type Name = keyof Tables;

const DIR = path.join(process.cwd(), ".data");

const defaults: { [K in Name]: () => Tables[K] } = {
  products: seedProducts,
  categories: seedCategoriesList,
  customers: () => [],
  sessions: () => [],
  resetTokens: () => [],
  addresses: () => [],
  wishlists: () => ({}),
  carts: () => ({}),
  orders: () => [],
  coupons: seedCoupons,
  giftCards: () => [],
  settings: seedSettings,
  bookings: () => [],
  messages: () => [],
  subscribers: () => [],
  outbox: () => [],
  counters: () => ({ order: 10000, invoice: 0 }),
  stripeEvents: () => [],
};

const file = (name: Name) => path.join(DIR, `${name}.json`);

export async function read<K extends Name>(name: K): Promise<Tables[K]> {
  try {
    return JSON.parse(await fs.readFile(file(name), "utf8")) as Tables[K];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    const value = defaults[name]();
    await writeFile(name, value);
    return value;
  }
}

async function writeFile<K extends Name>(name: K, value: Tables[K]) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${file(name)}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), "utf8");
  // Windows can briefly lock the target while another read has it open.
  for (let i = 0; ; i++) {
    try {
      await fs.rename(tmp, file(name));
      return;
    } catch (e) {
      if (i >= 5) {
        await fs.rm(tmp, { force: true });
        throw e;
      }
      await new Promise((r) => setTimeout(r, 20 * (i + 1)));
    }
  }
}

// One queue for the whole process (kept on globalThis so hot reloads share it).
const g = globalThis as unknown as { __ishiraQueue?: Promise<unknown> };

/**
 * Runs `fn` alone: nothing else writes until it finishes. Read the tables you
 * need inside, change them, and return the ones to save in `save`.
 */
export function transact<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  const run = async () => {
    const cache = new Map<Name, unknown>();
    const dirty = new Set<Name>();
    const tx: Tx = {
      async get(name) {
        if (!cache.has(name)) cache.set(name, await read(name));
        return cache.get(name) as never;
      },
      set(name, value) {
        cache.set(name, value);
        dirty.add(name);
      },
      touch(name) {
        dirty.add(name);
      },
    };
    const result = await fn(tx);
    for (const name of dirty) await writeFile(name, cache.get(name) as never);
    return result;
  };
  const next = (g.__ishiraQueue ?? Promise.resolve()).then(run, run);
  g.__ishiraQueue = next.catch(() => undefined);
  return next;
}

export type Tx = {
  get<K extends Name>(name: K): Promise<Tables[K]>;
  set<K extends Name>(name: K, value: Tables[K]): void;
  /** mark a table changed after mutating the object `get` returned */
  touch(name: Name): void;
};

export const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
export const token = (bytes = 24) => randomBytes(bytes).toString("base64url");
export const nowIso = () => new Date().toISOString();
