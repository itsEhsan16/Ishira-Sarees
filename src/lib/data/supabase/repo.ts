import "server-only";
import { randomBytes } from "node:crypto";
import type { Repo } from "../repo";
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
  SalesSummary,
  StoreSettings,
  Subscriber,
} from "../types";
import { seedSettings } from "../seed";
import { admin, check, UNIQUE } from "./client";

/*
 * The Supabase driver. Same behaviour as the local JSON driver, with the
 * steps that must not overlap (paying for an order, putting stock back)
 * done inside Postgres functions. Tables use snake_case columns; the maps
 * below turn rows into the camelCase types and back.
 */

type Row = Record<string, unknown>;

const lc = (s: string) => s.trim().toLowerCase();
const newId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${randomBytes(4).toString("hex")}`;
const token = (bytes = 24) => randomBytes(bytes).toString("base64url");
const nowIso = () => new Date().toISOString();

const giftCode = () => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  return `ISH-${pick()}-${pick()}`;
};

// ---------------------------------------------------------------------------
// Row mapping
// ---------------------------------------------------------------------------

/** camelCase field -> snake_case column, for every field of T */
type Columns<T> = { [K in keyof T]-?: string };

type Shape<T> = {
  columns: Columns<T>;
  /** timestamp fields, returned as ISO strings like the local driver */
  times?: (keyof T)[];
  /** numeric fields (Postgres numeric can come back as a string) */
  numbers?: (keyof T)[];
  /** optional fields: null in the database becomes "not set" */
  optional?: (keyof T)[];
};

const iso = (v: unknown) => (v == null ? null : new Date(String(v)).toISOString());

function fromRow<T>(shape: Shape<T>, row: Row): T {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(shape.columns) as (keyof T & string)[]) {
    let v = row[shape.columns[key]];
    if (shape.times?.includes(key)) v = iso(v);
    else if (shape.numbers?.includes(key) && v != null) v = Number(v);
    if (v == null && shape.optional?.includes(key)) continue;
    out[key] = v;
  }
  return out as T;
}

/** Only the fields present in `obj` are written; a field set to undefined is cleared. */
function toRow<T>(shape: Shape<T>, obj: Partial<NoInfer<T>>): Row {
  const row: Row = {};
  for (const key of Object.keys(obj) as (keyof T & string)[]) {
    const col = shape.columns[key];
    if (col) row[col] = obj[key] ?? null;
  }
  return row;
}

const productShape: Shape<Product> = {
  columns: {
    id: "id",
    slug: "slug",
    name: "name",
    detail: "detail",
    tagline: "tagline",
    description: "description",
    story: "story",
    priceAed: "price_aed",
    tag: "tag",
    image: "image",
    hoverImage: "hover_image",
    imagePosition: "image_position",
    gallery: "gallery",
    categories: "categories",
    colour: "colour",
    colourName: "colour_name",
    motif: "motif",
    occasion: "occasion",
    weave: "weave",
    specs: "specs",
    stock: "stock",
    lowStockThreshold: "low_stock_threshold",
    soldCount: "sold_count",
    status: "status",
    isFeatured: "is_featured",
    rank: "rank",
    seoTitle: "seo_title",
    seoDescription: "seo_description",
    createdAt: "created_at",
    updatedAt: "updated_at",
  },
  times: ["createdAt", "updatedAt"],
  numbers: ["priceAed"],
  optional: ["tag", "hoverImage", "imagePosition", "seoTitle", "seoDescription"],
};

const categoryShape: Shape<Category> = {
  columns: { id: "id", label: "label", description: "description", sortOrder: "sort_order" },
};

const customerShape: Shape<Customer> = {
  columns: {
    id: "id",
    email: "email",
    firstName: "first_name",
    lastName: "last_name",
    phone: "phone",
    newsletter: "newsletter",
    isAdmin: "is_admin",
    createdAt: "created_at",
  },
  times: ["createdAt"],
};

const addressShape: Shape<Address> = {
  columns: {
    id: "id",
    customerId: "customer_id",
    label: "label",
    firstName: "first_name",
    lastName: "last_name",
    phone: "phone",
    building: "building",
    apartment: "apartment",
    area: "area",
    emirate: "emirate",
    isDefault: "is_default",
  },
};

const orderShape: Shape<Order> = {
  columns: {
    id: "id",
    number: "number",
    accessKey: "access_key",
    customerId: "customer_id",
    email: "email",
    phone: "phone",
    firstName: "first_name",
    lastName: "last_name",
    address: "address",
    delivery: "delivery",
    gift: "gift",
    lines: "lines",
    couponCode: "coupon_code",
    giftCardCode: "gift_card_code",
    quote: "quote",
    status: "status",
    paymentStatus: "payment_status",
    paymentMethod: "payment_method",
    paymentProvider: "payment_provider",
    paymentRef: "payment_ref",
    carrier: "carrier",
    trackingNumber: "tracking_number",
    trackingUrl: "tracking_url",
    invoiceNumber: "invoice_number",
    notes: "notes",
    history: "history",
    createdAt: "created_at",
    paidAt: "paid_at",
    shippedAt: "shipped_at",
    deliveredAt: "delivered_at",
  },
  times: ["createdAt", "paidAt", "shippedAt", "deliveredAt"],
};

const couponShape: Shape<Coupon> = {
  columns: {
    id: "id",
    code: "code",
    type: "type",
    value: "value",
    active: "active",
    startsAt: "starts_at",
    expiresAt: "expires_at",
    minOrderAed: "min_order_aed",
    usageLimit: "usage_limit",
    usedCount: "used_count",
    createdAt: "created_at",
  },
  times: ["startsAt", "expiresAt", "createdAt"],
  numbers: ["value", "minOrderAed"],
};

const giftCardShape: Shape<GiftCard> = {
  columns: {
    id: "id",
    code: "code",
    amount: "amount",
    balance: "balance",
    to: "to",
    email: "email",
    from: "from",
    message: "message",
    sendOn: "send_on",
    orderId: "order_id",
    sentAt: "sent_at",
    createdAt: "created_at",
  },
  times: ["sentAt", "createdAt"],
  numbers: ["amount", "balance"],
};

const bookingShape: Shape<Booking> = {
  columns: {
    id: "id",
    name: "name",
    email: "email",
    phone: "phone",
    date: "date",
    time: "time",
    reason: "reason",
    guests: "guests",
    notes: "notes",
    status: "status",
    createdAt: "created_at",
  },
  times: ["createdAt"],
};

const messageShape: Shape<ContactMessage> = {
  columns: {
    id: "id",
    name: "name",
    email: "email",
    phone: "phone",
    topic: "topic",
    orderNumber: "order_number",
    message: "message",
    status: "status",
    createdAt: "created_at",
  },
  times: ["createdAt"],
};

const subscriberShape: Shape<Subscriber> = {
  columns: { id: "id", email: "email", source: "source", createdAt: "created_at" },
  times: ["createdAt"],
};

const outboxShape: Shape<OutboxEmail> = {
  columns: { id: "id", to: "to", subject: "subject", html: "html", text: "text", kind: "kind", createdAt: "created_at" },
  times: ["createdAt"],
};

const rows = <T>(shape: Shape<T>, data: Row[] | null) => (data ?? []).map((r) => fromRow(shape, r));
const one = <T>(shape: Shape<T>, data: Row | null) => (data ? fromRow(shape, data) : null);

/** Drops characters that would break a PostgREST `or` filter. */
const searchTerm = (q: string) => lc(q).replace(/[,()*%\\"]/g, " ").trim();

const sb = () => admin();

/** Updates one row by id and returns it, or throws "<what> not found". */
async function patchRow(table: string, id: string, row: Row, what: string): Promise<Row> {
  const res = await sb().from(table).update(row).eq("id", id).select().maybeSingle();
  const data = check(res, `Saving ${what.toLowerCase()}`);
  if (!data) throw new Error(`${what} not found`);
  return data as Row;
}

async function getOrder(id: string): Promise<Order | null> {
  const res = await sb().from("orders").select("*").eq("id", id).maybeSingle();
  return one(orderShape, check(res, "Loading order"));
}

// ---------------------------------------------------------------------------
// The driver
// ---------------------------------------------------------------------------

export const supabaseRepo: Repo = {
  driver: "supabase",

  products: {
    list: async () => {
      const res = await sb().from("products").select("*").order("rank").order("created_at");
      return rows(productShape, check(res, "Loading sarees"));
    },
    get: async (key) => {
      const res = await sb().from("products").select("*").or(`id.eq."${key.replace(/"/g, "")}",slug.eq."${key.replace(/"/g, "")}"`).limit(1);
      return rows(productShape, check(res, "Loading saree"))[0] ?? null;
    },
    save: async (input) => {
      const { id, ...fields } = input;
      const row = toRow(productShape, fields);
      delete row.sold_count;
      delete row.created_at;
      delete row.updated_at;
      const existing = id ? check(await sb().from("products").select("id").eq("id", id).maybeSingle(), "Loading saree") : null;
      const res = existing
        ? await sb().from("products").update(row).eq("id", id!).select().single()
        : await sb()
            .from("products")
            .insert({ ...row, id: newId("prod"), sold_count: 0 })
            .select()
            .single();
      if (res.error?.code === UNIQUE) throw new Error("Another saree already uses this URL name.");
      return fromRow(productShape, check(res, "Saving saree") as Row);
    },
    remove: async (id) => {
      const p = check(await sb().from("products").select("slug").eq("id", id).maybeSingle(), "Loading saree");
      if (p) {
        const used = await sb()
          .from("orders")
          .select("id", { count: "exact", head: true })
          .contains("lines", JSON.stringify([{ kind: "saree", slug: p.slug }]));
        check(used, "Checking orders");
        if ((used.count ?? 0) > 0) throw new Error("This saree has orders, so it can only be archived.");
      }
      check(await sb().from("products").delete().eq("id", id), "Deleting saree");
    },
  },

  categories: {
    list: async () => rows(categoryShape, check(await sb().from("categories").select("*").order("sort_order"), "Loading collections")),
    save: async (c) => {
      check(await sb().from("categories").upsert(toRow(categoryShape, c)), "Saving collection");
      return c;
    },
    remove: async (id) => {
      check(await sb().rpc("remove_category", { p_id: id }), "Deleting collection");
    },
  },

  customers: {
    list: async () => rows(customerShape, check(await sb().from("customers").select("*").order("created_at", { ascending: false }), "Loading customers")),
    get: async (id) => one(customerShape, check(await sb().from("customers").select("*").eq("id", id).maybeSingle(), "Loading customer")),
    getByEmail: async (email) => one(customerShape, check(await sb().from("customers").select("*").eq("email", lc(email)).maybeSingle(), "Loading customer")),
    update: async (id, patch) => {
      const row = toRow(customerShape, patch);
      if (typeof row.email === "string") row.email = lc(row.email);
      return fromRow(customerShape, await patchRow("customers", id, row, "Customer"));
    },
  },

  addresses: {
    list: async (customerId) =>
      rows(addressShape, check(await sb().from("addresses").select("*").eq("customer_id", customerId).order("id"), "Loading addresses")),
    save: async (a) => {
      const count = await sb().from("addresses").select("id", { count: "exact", head: true }).eq("customer_id", a.customerId);
      check(count, "Loading addresses");
      const saved: Address = { ...a, id: a.id ?? newId("addr"), isDefault: a.isDefault || !count.count };
      if (saved.isDefault) {
        check(await sb().from("addresses").update({ is_default: false }).eq("customer_id", a.customerId), "Saving address");
      }
      if (a.id) {
        // only the owner's own address can be changed
        check(await sb().from("addresses").update(toRow(addressShape, saved)).eq("id", a.id).eq("customer_id", a.customerId), "Saving address");
      } else {
        check(await sb().from("addresses").insert(toRow(addressShape, saved)), "Saving address");
      }
      return saved;
    },
    remove: async (customerId, id) => {
      check(await sb().from("addresses").delete().eq("id", id).eq("customer_id", customerId), "Deleting address");
      const left = check(await sb().from("addresses").select("id, is_default").eq("customer_id", customerId).order("id"), "Loading addresses") as Row[];
      if (left.length && !left.some((x) => x.is_default)) {
        check(await sb().from("addresses").update({ is_default: true }).eq("id", left[0].id as string), "Saving address");
      }
    },
  },

  wishlist: {
    get: async (customerId) => {
      const res = await sb().from("wishlists").select("slugs").eq("customer_id", customerId).maybeSingle();
      return (check(res, "Loading wishlist")?.slugs as string[] | undefined) ?? [];
    },
    set: async (customerId, slugs) => {
      const res = await sb()
        .from("wishlists")
        .upsert({ customer_id: customerId, slugs: [...new Set(slugs)], updated_at: nowIso() });
      check(res, "Saving wishlist");
    },
  },

  carts: {
    get: async (customerId) => {
      const res = await sb().from("carts").select("items").eq("customer_id", customerId).maybeSingle();
      return (check(res, "Loading bag")?.items as BagItem[] | undefined) ?? [];
    },
    set: async (customerId, items) => {
      check(await sb().from("carts").upsert({ customer_id: customerId, items, updated_at: nowIso() }), "Saving bag");
    },
  },

  orders: {
    create: async (o) => {
      const n = check(await sb().rpc("next_counter", { p_name: "order" }), "Numbering order") as number;
      const at = nowIso();
      const order: Order = {
        ...o,
        id: newId("ord"),
        number: `ISH-${n}`,
        accessKey: token(18),
        email: lc(o.email),
        status: "pending",
        paymentStatus: "unpaid",
        paymentRef: null,
        carrier: "",
        trackingNumber: "",
        trackingUrl: "",
        invoiceNumber: null,
        history: [{ from: null, to: "pending", note: "Order placed", at, by: "customer" }],
        createdAt: at,
        paidAt: null,
        shippedAt: null,
        deliveredAt: null,
      };
      const res = await sb().from("orders").insert(toRow(orderShape, order)).select().single();
      return fromRow(orderShape, check(res, "Saving order") as Row);
    },
    get: getOrder,
    getByNumber: async (n) =>
      one(orderShape, check(await sb().from("orders").select("*").eq("number", n.trim().toUpperCase()).maybeSingle(), "Loading order")),
    getByPaymentRef: async (ref) => {
      const res = await sb().from("orders").select("*").eq("payment_ref", ref).order("created_at", { ascending: false }).limit(1);
      return rows(orderShape, check(res, "Loading order"))[0] ?? null;
    },
    list: async (f = {}) => {
      let query = sb().from("orders").select("*");
      if (f.status && f.status !== "all") query = query.eq("status", f.status);
      if (f.from) query = query.gte("created_at", f.from);
      if (f.to) query = query.lte("created_at", `${f.to}T23:59:59.999Z`);
      const q = f.q ? searchTerm(f.q) : "";
      if (q) query = query.or(`number.ilike.*${q}*,email.ilike.*${q}*,search_name.ilike.*${q}*`);
      return rows(orderShape, check(await query.order("created_at", { ascending: false }), "Loading orders"));
    },
    listForCustomer: async (customerId) =>
      rows(orderShape, check(await sb().from("orders").select("*").eq("customer_id", customerId).order("created_at", { ascending: false }), "Loading orders")),
    update: async (id, patch, change) => {
      const row = toRow(orderShape, patch);
      delete row.id;
      if (change) {
        const cur = check(await sb().from("orders").select("history").eq("id", id).maybeSingle(), "Loading order");
        if (!cur) throw new Error("Order not found");
        row.history = [...((cur.history as Order["history"]) ?? []), { ...change, at: nowIso() }];
      }
      return fromRow(orderShape, await patchRow("orders", id, row, "Order"));
    },
    attachGuestOrders: async (customerId, email) => {
      const res = await sb().from("orders").update({ customer_id: customerId }).is("customer_id", null).eq("email", lc(email)).select("id");
      return (check(res, "Linking orders") ?? []).length;
    },
    finalizePaid: async (id, paymentRef) => {
      const res = await sb().rpc("finalize_paid_order", { p_order_id: id, p_payment_ref: paymentRef });
      const out = check(res, "Finishing payment") as { result: string; sold_out?: string[] };
      if (out.result === "not-found") return { ok: false, reason: "not-found" };
      const order = await getOrder(id);
      if (!order) return { ok: false, reason: "not-found" };
      if (out.result === "not-pending") return { ok: false, reason: "not-pending", order };
      if (out.result === "out-of-stock") return { ok: false, reason: "out-of-stock", order, soldOut: out.sold_out ?? [] };
      return { ok: true, order, alreadyPaid: out.result === "already-paid" };
    },
    restock: async (id) => {
      check(await sb().rpc("restock_order", { p_order_id: id }), "Putting stock back");
    },
    summary: async (fromIso) => {
      const res = await sb().rpc("sales_summary", { p_from: fromIso });
      const s = check(res, "Loading sales") as { orders: number; revenue: number | string; top: SalesSummary["top"] };
      const orders = Number(s.orders);
      const revenue = Number(s.revenue);
      return {
        orders,
        revenue,
        averageOrder: orders ? Math.round(revenue / orders) : 0,
        top: (s.top ?? []).map((t) => ({ ...t, sold: Number(t.sold), revenue: Number(t.revenue) })),
      };
    },
  },

  coupons: {
    list: async () => rows(couponShape, check(await sb().from("coupons").select("*").order("created_at", { ascending: false }), "Loading codes")),
    getByCode: async (code) =>
      one(couponShape, check(await sb().from("coupons").select("*").eq("code", code.trim().toUpperCase()).maybeSingle(), "Loading code")),
    save: async (c) => {
      const { id, ...fields } = c;
      const row = { ...toRow(couponShape, fields), code: c.code.trim().toUpperCase() };
      const existing = id ? check(await sb().from("coupons").select("id").eq("id", id).maybeSingle(), "Loading code") : null;
      const res = existing
        ? await sb().from("coupons").update(row).eq("id", id!).select().single()
        : await sb()
            .from("coupons")
            .insert({ ...row, id: newId("coupon"), used_count: 0, created_at: nowIso() })
            .select()
            .single();
      if (res.error?.code === UNIQUE) throw new Error("That code already exists.");
      return fromRow(couponShape, check(res, "Saving code") as Row);
    },
    remove: async (id) => {
      const c = check(await sb().from("coupons").select("used_count").eq("id", id).maybeSingle(), "Loading code");
      if (c && Number(c.used_count) > 0) throw new Error("This code has been used, so it can only be turned off.");
      check(await sb().from("coupons").delete().eq("id", id), "Deleting code");
    },
  },

  giftCards: {
    list: async () => rows(giftCardShape, check(await sb().from("gift_cards").select("*").order("created_at", { ascending: false }), "Loading gift cards")),
    getByCode: async (code) =>
      one(giftCardShape, check(await sb().from("gift_cards").select("*").eq("code", code.trim().toUpperCase()).maybeSingle(), "Loading gift card")),
    create: async (g) => {
      // a clash is very unlikely, but try a new code if it happens
      for (let i = 0; ; i++) {
        const card: GiftCard = { ...g, id: newId("gift"), code: giftCode(), balance: g.amount, sentAt: null, createdAt: nowIso() };
        const res = await sb().from("gift_cards").insert(toRow(giftCardShape, card)).select().single();
        if (res.error?.code === UNIQUE && i < 3) continue;
        return fromRow(giftCardShape, check(res, "Saving gift card") as Row);
      }
    },
    update: async (id, patch) => {
      const row = toRow(giftCardShape, patch);
      delete row.id;
      return fromRow(giftCardShape, await patchRow("gift_cards", id, row, "Gift card"));
    },
  },

  settings: {
    get: async () => {
      const res = await sb().from("settings").select("data").eq("id", 1).maybeSingle();
      const row = check(res, "Loading settings");
      if (row) return { ...seedSettings(), ...(row.data as Partial<StoreSettings>) };
      const first = seedSettings();
      check(await sb().from("settings").upsert({ id: 1, data: first }, { onConflict: "id", ignoreDuplicates: true }), "Saving settings");
      return first;
    },
    save: async (s: StoreSettings) => {
      check(await sb().from("settings").upsert({ id: 1, data: s, updated_at: nowIso() }), "Saving settings");
      return s;
    },
  },

  bookings: {
    list: async () => rows(bookingShape, check(await sb().from("bookings").select("*").order("created_at", { ascending: false }), "Loading bookings")),
    add: async (b) => {
      const saved: Booking = { ...b, id: newId("book"), status: "new", createdAt: nowIso() };
      const res = await sb().from("bookings").insert(toRow(bookingShape, saved)).select().single();
      return fromRow(bookingShape, check(res, "Saving booking") as Row);
    },
    update: async (id, patch) => {
      const row = toRow(bookingShape, patch);
      delete row.id;
      return fromRow(bookingShape, await patchRow("bookings", id, row, "Booking"));
    },
  },

  messages: {
    list: async () => rows(messageShape, check(await sb().from("messages").select("*").order("created_at", { ascending: false }), "Loading messages")),
    add: async (m) => {
      const saved: ContactMessage = { ...m, id: newId("msg"), status: "new", createdAt: nowIso() };
      const res = await sb().from("messages").insert(toRow(messageShape, saved)).select().single();
      return fromRow(messageShape, check(res, "Saving message") as Row);
    },
    update: async (id, patch) => {
      const row = toRow(messageShape, patch);
      delete row.id;
      return fromRow(messageShape, await patchRow("messages", id, row, "Message"));
    },
  },

  subscribers: {
    list: async () => rows(subscriberShape, check(await sb().from("subscribers").select("*").order("created_at", { ascending: false }), "Loading subscribers")),
    add: async (email, source) => {
      const res = await sb().from("subscribers").insert({ id: newId("sub"), email: lc(email), source, created_at: nowIso() });
      if (res.error?.code === UNIQUE) return false;
      check(res, "Saving subscriber");
      return true;
    },
    remove: async (id) => {
      check(await sb().from("subscribers").delete().eq("id", id), "Removing subscriber");
    },
  },

  outbox: {
    list: async () => rows(outboxShape, check(await sb().from("outbox").select("*").order("created_at", { ascending: false }).limit(300), "Loading emails")),
    add: async (e) => {
      // a trigger keeps only the last 300
      const saved: OutboxEmail = { ...e, id: newId("mail"), createdAt: nowIso() };
      check(await sb().from("outbox").insert(toRow(outboxShape, saved)), "Saving email");
      return saved;
    },
  },

  stripeEvents: {
    record: async (id, type) => {
      const res = await sb().from("stripe_events").insert({ id, type });
      if (res.error?.code === UNIQUE) return false;
      check(res, "Saving Stripe event");
      return true;
    },
  },
};
