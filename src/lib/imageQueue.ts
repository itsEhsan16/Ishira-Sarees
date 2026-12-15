/*
 * Loads every image's full-quality version in the background, starting as soon as the page lands.
 *
 * Each <Image> (src/components/ui/SmartImage.tsx) first shows a normal-quality version, which is
 * small and fast. It then registers its full-quality version here. The queue fetches those a few
 * at a time, nearest to the screen first; above-the-fold images start straight away, the rest once
 * the page has loaded. When one is downloaded and decoded, the <Image> swaps to it, so the change
 * is instant and there is never an empty frame.
 *
 * On slow connections (or with Data Saver on) it fetches fewer at once, so the images on screen
 * finish first.
 */

export type HighAttrs = { src: string; srcSet?: string; sizes?: string };

type Item = {
  key: string;
  attrs: HighAttrs;
  el: HTMLElement | null;
  eager: boolean;
};

const ready = new Set<string>();
const failed = new Set<string>();
const pending = new Map<string, Item>();
const inFlight = new Set<string>();
const listeners = new Map<string, Set<() => void>>();

/* progress of the images that were on screen when they appeared (drives the top loading bar) */
const batch = new Set<string>();
let batchDone = 0;
const progressListeners = new Set<() => void>();
let progressSnapshot = { total: 0, done: 0 };

let started = false;
let startHooked = false;

type NetworkInfo = { effectiveType?: string; saveData?: boolean };

function concurrency() {
  const c = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  if (c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g") return 1;
  if (c?.effectiveType === "3g") return 2;
  return 4;
}

function onScreen(el: HTMLElement | null) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
}

function distance(el: HTMLElement | null) {
  if (!el || !el.isConnected) return Number.MAX_SAFE_INTEGER;
  const r = el.getBoundingClientRect();
  if (r.bottom > 0 && r.top < window.innerHeight) return 0;
  return r.top >= window.innerHeight ? r.top - window.innerHeight : -r.bottom;
}

function emitProgress() {
  progressSnapshot = { total: batch.size, done: batchDone };
  progressListeners.forEach((l) => l());
}

function settle(key: string, ok: boolean) {
  inFlight.delete(key);
  (ok ? ready : failed).add(key);
  listeners.get(key)?.forEach((l) => l());
  if (batch.has(key)) {
    batchDone++;
    if (batchDone >= batch.size) {
      // batch finished: report it once, then start a fresh one for the next screen of images
      emitProgress();
      batch.clear();
      batchDone = 0;
    }
  }
  emitProgress();
  pump();
}

function load(item: Item) {
  inFlight.add(item.key);
  const img = new window.Image();
  img.decoding = "async";
  // sizes before srcset, so the browser picks the same file the real <img> will
  if (item.attrs.sizes) img.sizes = item.attrs.sizes;
  if (item.attrs.srcSet) img.srcset = item.attrs.srcSet;
  img.src = item.attrs.src;
  img
    .decode()
    .then(() => settle(item.key, true))
    .catch(() => settle(item.key, false));
}

function pump() {
  const limit = concurrency();
  while (inFlight.size < limit && pending.size) {
    let best: Item | null = null;
    let bestScore = Infinity;
    for (const item of pending.values()) {
      if (!started && !item.eager) continue;
      const score = (item.eager ? -1e9 : 0) + distance(item.el);
      if (score < bestScore) {
        best = item;
        bestScore = score;
      }
    }
    if (!best) return;
    pending.delete(best.key);
    load(best);
  }
}

function start() {
  if (started) return;
  started = true;
  pump();
}

function hookStart() {
  if (startHooked) return;
  startHooked = true;
  if (document.readyState === "complete") setTimeout(start, 0);
  else window.addEventListener("load", start, { once: true });
  // don't wait forever on a page that never fires "load" (a stuck third-party request, say)
  setTimeout(start, 3000);
}

export function register(key: string, attrs: HighAttrs, el: HTMLElement | null, eager: boolean) {
  if (ready.has(key) || failed.has(key)) return;
  hookStart();
  if (inFlight.has(key)) return;
  const existing = pending.get(key);
  if (existing) {
    existing.el = existing.el?.isConnected ? existing.el : el;
    existing.eager ||= eager;
  } else {
    pending.set(key, { key, attrs, el, eager });
  }
  if ((eager || onScreen(el)) && !batch.has(key)) {
    batch.add(key);
    emitProgress();
  }
  pump();
}

export function isReady(key: string) {
  return ready.has(key);
}

export function subscribe(key: string, cb: () => void) {
  let set = listeners.get(key);
  if (!set) listeners.set(key, (set = new Set()));
  set.add(cb);
  return () => {
    set.delete(cb);
  };
}

export function subscribeProgress(cb: () => void) {
  progressListeners.add(cb);
  return () => {
    progressListeners.delete(cb);
  };
}

export function getProgress() {
  return progressSnapshot;
}

const emptyProgress = { total: 0, done: 0 };
export function getServerProgress() {
  return emptyProgress;
}
