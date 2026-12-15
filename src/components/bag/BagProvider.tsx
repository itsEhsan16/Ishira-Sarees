"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, Suspense } from "react";
import { isGiftCard, itemKey, toLine, type BagItem, type BagLine, type GiftCardItem } from "@/content/bag";
import { useStore } from "@/components/store/StoreProvider";
import { saveBag, syncBag } from "@/app/actions/bag";
import BagDrawer from "./BagDrawer";

// Guests keep the bag in this browser. Signed-in customers also have it saved
// on the server, so it follows them to other devices (merged at sign-in).
const BAG_KEY = "ishira-bag";
const WISHLIST_KEY = "ishira-wishlist";

type BagContext = {
  /** false until the saved bag has been read on the client */
  ready: boolean;
  /** true once the server says a customer is signed in */
  signedIn: boolean;
  lines: BagLine[];
  count: number;
  has: (slug: string) => boolean;
  add: (slug: string, tailored: boolean) => void;
  /** adds a gift card line and opens the drawer on it */
  addGiftCard: (card: Omit<GiftCardItem, "kind" | "id">) => void;
  setTailored: (slug: string, tailored: boolean) => void;
  /** removes a line by saree slug or gift card id */
  remove: (key: string) => void;
  clear: () => void;
  wishlist: string[];
  toggleWishlist: (slug: string) => void;
  moveToWishlist: (slug: string) => void;
  /** re-reads the saved bag from the server (after sign-in or sign-out) */
  resync: () => Promise<void>;
  /** forgets the bag and wishlist in this browser (after sign-out) */
  forget: () => void;
  /** raw saved items, for checkout */
  items: BagItem[];
  /** the "Added to your bag" drawer */
  drawer: { open: boolean; slug: string | null };
  closeDrawer: () => void;
};

const Ctx = createContext<BagContext | null>(null);

export const useBag = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useBag must be used inside <BagProvider>");
  return c;
};

/* The bag and wishlist live in localStorage, read through useSyncExternalStore
   so every component (and other tabs) sees the same saved value. */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => (e.key === BAG_KEY || e.key === WISHLIST_KEY) && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
};
const parse = <T,>(raw: string | null, fallback: T): T => {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
  listeners.forEach((l) => l());
};
const update = <T,>(key: string, fallback: T, fn: (cur: T) => T) => write(key, fn(parse(localStorage.getItem(key), fallback)));
const useStored = (key: string) =>
  useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );

const newGiftCardId = () => `gc-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export default function BagProvider({ children }: { children: ReactNode }) {
  const { find, settings } = useStore();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const rawBag = useStored(BAG_KEY);
  const rawWishlist = useStored(WISHLIST_KEY);
  const items = useMemo(() => parse<BagItem[]>(rawBag, []).filter((i) => toLine(i, find, settings)), [rawBag, find, settings]);
  const wishlist = useMemo(() => parse<string[]>(rawWishlist, []), [rawWishlist]);
  const [drawer, setDrawer] = useState<{ open: boolean; slug: string | null }>({ open: false, slug: null });
  const [signedIn, setSignedIn] = useState(false);

  // Read the saved bag from the server once, and after sign-in / sign-out.
  const resync = useCallback(async () => {
    const r = await syncBag({ items: parse(localStorage.getItem(BAG_KEY), []), wishlist: parse(localStorage.getItem(WISHLIST_KEY), []) });
    setSignedIn(r.signedIn);
    if (r.signedIn) {
      write(BAG_KEY, r.items);
      write(WISHLIST_KEY, r.wishlist);
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the saved bag from the server once
    resync().catch(() => undefined);
  }, [resync]);

  // Save every change for a signed-in customer (skipping the first read).
  const lastSaved = useRef<string | null>(null);
  useEffect(() => {
    if (!signedIn) return;
    const snapshot = `${rawBag}|${rawWishlist}`;
    if (lastSaved.current === null) {
      lastSaved.current = snapshot;
      return;
    }
    if (lastSaved.current === snapshot) return;
    lastSaved.current = snapshot;
    const t = setTimeout(() => saveBag({ items: parse(rawBag, []), wishlist: parse(rawWishlist, []) }).catch(() => undefined), 300);
    return () => clearTimeout(t);
  }, [signedIn, rawBag, rawWishlist]);

  const setItems = useCallback((fn: (cur: BagItem[]) => BagItem[]) => update(BAG_KEY, [] as BagItem[], fn), []);
  const setWishlist = useCallback((fn: (cur: string[]) => string[]) => update(WISHLIST_KEY, [] as string[], fn), []);

  const add = useCallback(
    (slug: string, tailored: boolean) => {
      setItems((cur) => [...cur.filter((i) => itemKey(i) !== slug), { kind: "saree", slug, tailored }]);
      setDrawer({ open: true, slug });
    },
    [setItems],
  );
  const addGiftCard = useCallback(
    (card: Omit<GiftCardItem, "kind" | "id">) => {
      const id = newGiftCardId();
      setItems((cur) => [...cur, { kind: "gift-card", id, ...card }]);
      setDrawer({ open: true, slug: id });
    },
    [setItems],
  );
  const setTailored = useCallback(
    (slug: string, tailored: boolean) => setItems((cur) => cur.map((i) => (!isGiftCard(i) && i.slug === slug ? { ...i, tailored } : i))),
    [setItems],
  );
  const remove = useCallback((key: string) => setItems((cur) => cur.filter((i) => itemKey(i) !== key)), [setItems]);
  const clear = useCallback(() => setItems(() => []), [setItems]);
  const toggleWishlist = useCallback(
    (slug: string) => setWishlist((cur) => (cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug])),
    [setWishlist],
  );
  const moveToWishlist = useCallback(
    (slug: string) => {
      setWishlist((cur) => (cur.includes(slug) ? cur : [...cur, slug]));
      setItems((cur) => cur.filter((i) => itemKey(i) !== slug));
    },
    [setItems, setWishlist],
  );
  const forget = useCallback(() => {
    lastSaved.current = null;
    setSignedIn(false);
    write(BAG_KEY, []);
    write(WISHLIST_KEY, []);
  }, []);
  const closeDrawer = useCallback(() => setDrawer((d) => ({ ...d, open: false })), []);

  const value = useMemo<BagContext>(() => {
    const lines = items.map((i) => toLine(i, find, settings)).filter((l): l is BagLine => !!l);
    return {
      ready,
      signedIn,
      lines,
      items,
      count: lines.length,
      has: (slug) => items.some((i) => !isGiftCard(i) && i.slug === slug),
      add,
      addGiftCard,
      setTailored,
      remove,
      clear,
      wishlist,
      toggleWishlist,
      moveToWishlist,
      resync,
      forget,
      drawer,
      closeDrawer,
    };
  }, [ready, signedIn, items, wishlist, drawer, find, settings, add, addGiftCard, setTailored, remove, clear, toggleWishlist, moveToWishlist, resync, forget, closeDrawer]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {/* reads the URL, so it streams in after the page */}
      <Suspense fallback={null}>
        <BagDrawer />
      </Suspense>
    </Ctx.Provider>
  );
}
