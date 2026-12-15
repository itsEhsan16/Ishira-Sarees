import "server-only";
import type { Repo } from "../repo";
import type { Order, OrderStatus, StoreSettings } from "../types";
import { newId, nowIso, read, token, transact } from "./store";

const PAID_STATES: OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
const lc = (s: string) => s.trim().toLowerCase();
const byNewest = <T extends { createdAt: string }>(a: T, b: T) => b.createdAt.localeCompare(a.createdAt);

function patchById<T extends { id: string }>(list: T[], id: string, patch: Partial<T>, what: string): T {
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) throw new Error(`${what} not found`);
  list[i] = { ...list[i], ...patch, id };
  return list[i];
}

const giftCode = () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  return `ISH-${pick()}-${pick()}`;
};

export const localRepo: Repo = {
  driver: "local",

  products: {
    list: async () => [...(await read("products"))].sort((a, b) => a.rank - b.rank),
    get: async (key) => (await read("products")).find((p) => p.id === key || p.slug === key) ?? null,
    save: (input) =>
      transact(async (tx) => {
        const list = await tx.get("products");
        if (list.some((p) => p.slug === input.slug && p.id !== input.id)) throw new Error("Another saree already uses this URL name.");
        const now = nowIso();
        const existing = input.id ? list.find((p) => p.id === input.id) : undefined;
        const saved = existing
          ? { ...existing, ...input, id: existing.id, updatedAt: now }
          : { ...input, id: newId("prod"), soldCount: 0, createdAt: now, updatedAt: now };
        tx.set("products", existing ? list.map((p) => (p.id === saved.id ? saved : p)) : [...list, saved]);
        return saved;
      }),
    remove: (id) =>
      transact(async (tx) => {
        const orders = await tx.get("orders");
        const p = (await tx.get("products")).find((x) => x.id === id);
        if (p && orders.some((o) => o.lines.some((l) => l.kind === "saree" && l.slug === p.slug))) {
          throw new Error("This saree has orders, so it can only be archived.");
        }
        tx.set("products", (await tx.get("products")).filter((x) => x.id !== id));
      }),
  },

  categories: {
    list: async () => [...(await read("categories"))].sort((a, b) => a.sortOrder - b.sortOrder),
    save: (c) =>
      transact(async (tx) => {
        const list = await tx.get("categories");
        tx.set("categories", list.some((x) => x.id === c.id) ? list.map((x) => (x.id === c.id ? c : x)) : [...list, c]);
        return c;
      }),
    remove: (id) =>
      transact(async (tx) => {
        tx.set("categories", (await tx.get("categories")).filter((x) => x.id !== id));
        const products = await tx.get("products");
        products.forEach((p) => (p.categories = p.categories.filter((c) => c !== id)));
        tx.touch("products");
      }),
  },

  customers: {
    list: async () => (await read("customers")).map(({ passwordHash: _, ...c }) => c).sort(byNewest),
    get: async (id) => {
      const c = (await read("customers")).find((x) => x.id === id);
      if (!c) return null;
      const { passwordHash: _, ...rest } = c;
      return rest;
    },
    getByEmail: async (email) => {
      const c = (await read("customers")).find((x) => x.email === lc(email));
      if (!c) return null;
      const { passwordHash: _, ...rest } = c;
      return rest;
    },
    update: (id, patch) =>
      transact(async (tx) => {
        const list = await tx.get("customers");
        const { passwordHash: _, ...c } = patchById(list, id, patch as Partial<(typeof list)[number]>, "Customer");
        tx.touch("customers");
        return c;
      }),
  },

  addresses: {
    list: async (customerId) => (await read("addresses")).filter((a) => a.customerId === customerId),
    save: (a) =>
      transact(async (tx) => {
        let list = await tx.get("addresses");
        const mine = list.filter((x) => x.customerId === a.customerId);
        const saved = { ...a, id: a.id ?? newId("addr"), isDefault: a.isDefault || mine.length === 0 };
        if (saved.isDefault) list = list.map((x) => (x.customerId === a.customerId ? { ...x, isDefault: false } : x));
        list = a.id ? list.map((x) => (x.id === a.id && x.customerId === a.customerId ? saved : x)) : [...list, saved];
        tx.set("addresses", list);
        return saved;
      }),
    remove: (customerId, id) =>
      transact(async (tx) => {
        const list = (await tx.get("addresses")).filter((x) => !(x.id === id && x.customerId === customerId));
        const mine = list.filter((x) => x.customerId === customerId);
        if (mine.length && !mine.some((x) => x.isDefault)) mine[0].isDefault = true;
        tx.set("addresses", list);
      }),
  },

  wishlist: {
    get: async (customerId) => (await read("wishlists"))[customerId] ?? [],
    set: (customerId, slugs) =>
      transact(async (tx) => {
        const all = await tx.get("wishlists");
        all[customerId] = [...new Set(slugs)];
        tx.touch("wishlists");
      }),
  },

  carts: {
    get: async (customerId) => (await read("carts"))[customerId] ?? [],
    set: (customerId, items) =>
      transact(async (tx) => {
        const all = await tx.get("carts");
        all[customerId] = items;
        tx.touch("carts");
      }),
  },

  orders: {
    create: (o) =>
      transact(async (tx) => {
        const counters = await tx.get("counters");
        counters.order += 1;
        tx.touch("counters");
        const order: Order = {
          ...o,
          id: newId("ord"),
          number: `ISH-${counters.order}`,
          accessKey: token(18),
          email: lc(o.email),
          status: "pending",
          paymentStatus: "unpaid",
          paymentRef: null,
          carrier: "",
          trackingNumber: "",
          trackingUrl: "",
          invoiceNumber: null,
          history: [{ from: null, to: "pending", note: "Order placed", at: nowIso(), by: "customer" }],
          createdAt: nowIso(),
          paidAt: null,
          shippedAt: null,
          deliveredAt: null,
        };
        tx.set("orders", [...(await tx.get("orders")), order]);
        return order;
      }),
    get: async (id) => (await read("orders")).find((o) => o.id === id) ?? null,
    getByNumber: async (n) => (await read("orders")).find((o) => o.number === n.trim().toUpperCase()) ?? null,
    getByPaymentRef: async (ref) => (await read("orders")).find((o) => o.paymentRef === ref) ?? null,
    list: async (f = {}) => {
      const q = f.q ? lc(f.q) : "";
      return (await read("orders"))
        .filter((o) => !f.status || f.status === "all" || o.status === f.status)
        .filter((o) => !f.from || o.createdAt >= f.from)
        .filter((o) => !f.to || o.createdAt <= `${f.to}T23:59:59.999Z`)
        .filter((o) => !q || o.number.toLowerCase().includes(q) || o.email.includes(q) || `${o.firstName} ${o.lastName}`.toLowerCase().includes(q))
        .sort(byNewest);
    },
    listForCustomer: async (customerId) => (await read("orders")).filter((o) => o.customerId === customerId).sort(byNewest),
    update: (id, patch, change) =>
      transact(async (tx) => {
        const list = await tx.get("orders");
        const cur = list.find((o) => o.id === id);
        if (!cur) throw new Error("Order not found");
        const history = change ? [...cur.history, { ...change, at: nowIso() }] : cur.history;
        const saved = patchById(list, id, { ...patch, history }, "Order");
        tx.touch("orders");
        return saved;
      }),
    attachGuestOrders: (customerId, email) =>
      transact(async (tx) => {
        const list = await tx.get("orders");
        let n = 0;
        for (const o of list) {
          if (!o.customerId && o.email === lc(email)) {
            o.customerId = customerId;
            n++;
          }
        }
        if (n) tx.touch("orders");
        return n;
      }),
    finalizePaid: (id, paymentRef) =>
      transact(async (tx) => {
        const orders = await tx.get("orders");
        const order = orders.find((o) => o.id === id);
        if (!order) return { ok: false, reason: "not-found" } as const;
        if (PAID_STATES.includes(order.status) && order.paymentStatus === "succeeded") return { ok: true, order, alreadyPaid: true } as const;
        if (order.status !== "pending") return { ok: false, reason: "not-pending", order } as const;

        const products = await tx.get("products");
        const sarees = order.lines.filter((l) => l.kind === "saree");
        const soldOut = sarees.filter((l) => (products.find((p) => p.slug === l.slug)?.stock ?? 0) < 1).map((l) => l.name);
        if (soldOut.length) return { ok: false, reason: "out-of-stock", order, soldOut } as const;

        for (const l of sarees) {
          const p = products.find((x) => x.slug === l.slug)!;
          p.stock -= 1;
          p.soldCount += 1;
          p.updatedAt = nowIso();
        }
        tx.touch("products");

        if (order.couponCode) {
          const c = (await tx.get("coupons")).find((x) => x.code === order.couponCode);
          if (c) {
            c.usedCount += 1;
            tx.touch("coupons");
          }
        }
        if (order.giftCardCode && order.quote.giftCard > 0) {
          const g = (await tx.get("giftCards")).find((x) => x.code === order.giftCardCode);
          if (g) {
            g.balance = Math.max(0, g.balance - order.quote.giftCard);
            tx.touch("giftCards");
          }
        }

        const counters = await tx.get("counters");
        counters.invoice += 1;
        tx.touch("counters");
        const at = nowIso();
        order.status = "paid";
        order.paymentStatus = "succeeded";
        order.paymentRef = paymentRef;
        order.paidAt = at;
        order.invoiceNumber = `ISH-${at.slice(0, 4)}-${String(counters.invoice).padStart(4, "0")}`;
        order.history.push({ from: "pending", to: "paid", note: "Payment received", at, by: "system" });
        tx.touch("orders");
        return { ok: true, order, alreadyPaid: false } as const;
      }),
    restock: (id) =>
      transact(async (tx) => {
        const order = (await tx.get("orders")).find((o) => o.id === id);
        if (!order) return;
        const products = await tx.get("products");
        for (const l of order.lines.filter((x) => x.kind === "saree")) {
          const p = products.find((x) => x.slug === l.slug);
          if (p) {
            p.stock += 1;
            p.soldCount = Math.max(0, p.soldCount - 1);
          }
        }
        tx.touch("products");
      }),
    summary: async (fromIso) => {
      const paid = (await read("orders")).filter((o) => PAID_STATES.includes(o.status) && o.paidAt && (!fromIso || o.paidAt >= fromIso));
      const revenue = paid.reduce((s, o) => s + o.quote.total, 0);
      const top = new Map<string, { slug: string; name: string; sold: number; revenue: number }>();
      for (const o of paid)
        for (const l of o.lines.filter((x) => x.kind === "saree")) {
          const t = top.get(l.slug) ?? { slug: l.slug, name: l.name, sold: 0, revenue: 0 };
          t.sold += 1;
          t.revenue += l.price;
          top.set(l.slug, t);
        }
      return {
        orders: paid.length,
        revenue,
        averageOrder: paid.length ? Math.round(revenue / paid.length) : 0,
        top: [...top.values()].sort((a, b) => b.sold - a.sold || b.revenue - a.revenue).slice(0, 5),
      };
    },
  },

  coupons: {
    list: async () => (await read("coupons")).sort(byNewest),
    getByCode: async (code) => (await read("coupons")).find((c) => c.code === code.trim().toUpperCase()) ?? null,
    save: (c) =>
      transact(async (tx) => {
        const list = await tx.get("coupons");
        const code = c.code.trim().toUpperCase();
        if (list.some((x) => x.code === code && x.id !== c.id)) throw new Error("That code already exists.");
        const existing = c.id ? list.find((x) => x.id === c.id) : undefined;
        const saved = existing ? { ...existing, ...c, code, id: existing.id } : { ...c, code, id: newId("coupon"), usedCount: 0, createdAt: nowIso() };
        tx.set("coupons", existing ? list.map((x) => (x.id === saved.id ? saved : x)) : [...list, saved]);
        return saved;
      }),
    remove: (id) =>
      transact(async (tx) => {
        const list = await tx.get("coupons");
        if (list.find((c) => c.id === id)?.usedCount) throw new Error("This code has been used, so it can only be turned off.");
        tx.set("coupons", list.filter((c) => c.id !== id));
      }),
  },

  giftCards: {
    list: async () => (await read("giftCards")).sort(byNewest),
    getByCode: async (code) => (await read("giftCards")).find((g) => g.code === code.trim().toUpperCase()) ?? null,
    create: (g) =>
      transact(async (tx) => {
        const card = { ...g, id: newId("gift"), code: giftCode(), balance: g.amount, sentAt: null, createdAt: nowIso() };
        tx.set("giftCards", [...(await tx.get("giftCards")), card]);
        return card;
      }),
    update: (id, patch) =>
      transact(async (tx) => {
        const saved = patchById(await tx.get("giftCards"), id, patch, "Gift card");
        tx.touch("giftCards");
        return saved;
      }),
  },

  settings: {
    get: async () => read("settings"),
    save: (s: StoreSettings) =>
      transact(async (tx) => {
        tx.set("settings", s);
        return s;
      }),
  },

  bookings: {
    list: async () => (await read("bookings")).sort(byNewest),
    add: (b) =>
      transact(async (tx) => {
        const saved = { ...b, id: newId("book"), status: "new" as const, createdAt: nowIso() };
        tx.set("bookings", [...(await tx.get("bookings")), saved]);
        return saved;
      }),
    update: (id, patch) =>
      transact(async (tx) => {
        const saved = patchById(await tx.get("bookings"), id, patch, "Booking");
        tx.touch("bookings");
        return saved;
      }),
  },

  messages: {
    list: async () => (await read("messages")).sort(byNewest),
    add: (m) =>
      transact(async (tx) => {
        const saved = { ...m, id: newId("msg"), status: "new" as const, createdAt: nowIso() };
        tx.set("messages", [...(await tx.get("messages")), saved]);
        return saved;
      }),
    update: (id, patch) =>
      transact(async (tx) => {
        const saved = patchById(await tx.get("messages"), id, patch, "Message");
        tx.touch("messages");
        return saved;
      }),
  },

  subscribers: {
    list: async () => (await read("subscribers")).sort(byNewest),
    add: (email, source) =>
      transact(async (tx) => {
        const list = await tx.get("subscribers");
        if (list.some((s) => s.email === lc(email))) return false;
        tx.set("subscribers", [...list, { id: newId("sub"), email: lc(email), source, createdAt: nowIso() }]);
        return true;
      }),
    remove: (id) =>
      transact(async (tx) => {
        tx.set("subscribers", (await tx.get("subscribers")).filter((s) => s.id !== id));
      }),
  },

  outbox: {
    list: async () => (await read("outbox")).sort(byNewest),
    add: (e) =>
      transact(async (tx) => {
        const saved = { ...e, id: newId("mail"), createdAt: nowIso() };
        // keep the last 300 emails
        tx.set("outbox", [...(await tx.get("outbox")), saved].slice(-300));
        return saved;
      }),
  },

  stripeEvents: {
    record: (id, type) =>
      transact(async (tx) => {
        const list = await tx.get("stripeEvents");
        if (list.some((e) => e.id === id)) return false;
        tx.set("stripeEvents", [...list, { id, type, at: nowIso() }].slice(-1000));
        return true;
      }),
  },
};
