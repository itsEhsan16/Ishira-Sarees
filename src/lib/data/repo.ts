import type {
  Address,
  BagItem,
  Booking,
  Category,
  ContactMessage,
  Coupon,
  Customer,
  GiftCard,
  NewOrder,
  Order,
  OrderFilter,
  OutboxEmail,
  Product,
  SalesSummary,
  StatusChange,
  StoreSettings,
  Subscriber,
} from "./types";

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt" | "soldCount"> & { id?: string };

/** The result of turning a pending order into a paid one. */
export type FinalizeResult =
  | { ok: true; order: Order; alreadyPaid: boolean }
  | { ok: false; reason: "not-found" | "not-pending" | "out-of-stock"; order?: Order; soldOut?: string[] };

/**
 * Everything the app reads and writes. Two drivers implement it:
 * `local` (JSON files in .data/) now, and `supabase` once the account exists.
 * App code imports `db` from "@/lib/data" and never a driver directly.
 */
export interface Repo {
  driver: "local" | "supabase";

  products: {
    list(): Promise<Product[]>;
    get(idOrSlug: string): Promise<Product | null>;
    save(input: ProductInput): Promise<Product>;
    remove(id: string): Promise<void>;
  };
  categories: {
    list(): Promise<Category[]>;
    save(c: Category): Promise<Category>;
    remove(id: string): Promise<void>;
  };
  customers: {
    list(): Promise<Customer[]>;
    get(id: string): Promise<Customer | null>;
    getByEmail(email: string): Promise<Customer | null>;
    update(id: string, patch: Partial<Omit<Customer, "id" | "createdAt">>): Promise<Customer>;
  };
  addresses: {
    list(customerId: string): Promise<Address[]>;
    save(a: Omit<Address, "id"> & { id?: string }): Promise<Address>;
    remove(customerId: string, id: string): Promise<void>;
  };
  wishlist: {
    get(customerId: string): Promise<string[]>;
    set(customerId: string, slugs: string[]): Promise<void>;
  };
  carts: {
    get(customerId: string): Promise<BagItem[]>;
    set(customerId: string, items: BagItem[]): Promise<void>;
  };
  orders: {
    create(o: NewOrder): Promise<Order>;
    get(id: string): Promise<Order | null>;
    getByNumber(number: string): Promise<Order | null>;
    getByPaymentRef(ref: string): Promise<Order | null>;
    list(filter?: OrderFilter): Promise<Order[]>;
    listForCustomer(customerId: string): Promise<Order[]>;
    update(id: string, patch: Partial<Order>, change?: Omit<StatusChange, "at">): Promise<Order>;
    /** guest orders placed with this email now belong to the customer */
    attachGuestOrders(customerId: string, email: string): Promise<number>;
    /** mark paid, take stock, count coupon use and give an invoice number, all at once */
    finalizePaid(id: string, paymentRef: string): Promise<FinalizeResult>;
    /** put stock back for a paid order that was cancelled or refunded */
    restock(id: string): Promise<void>;
    summary(fromIso: string | null): Promise<SalesSummary>;
  };
  coupons: {
    list(): Promise<Coupon[]>;
    getByCode(code: string): Promise<Coupon | null>;
    save(c: Omit<Coupon, "id" | "createdAt" | "usedCount"> & { id?: string }): Promise<Coupon>;
    remove(id: string): Promise<void>;
  };
  giftCards: {
    list(): Promise<GiftCard[]>;
    getByCode(code: string): Promise<GiftCard | null>;
    create(g: Omit<GiftCard, "id" | "code" | "createdAt" | "balance" | "sentAt">): Promise<GiftCard>;
    update(id: string, patch: Partial<GiftCard>): Promise<GiftCard>;
  };
  settings: {
    get(): Promise<StoreSettings>;
    save(s: StoreSettings): Promise<StoreSettings>;
  };
  bookings: {
    list(): Promise<Booking[]>;
    add(b: Omit<Booking, "id" | "createdAt" | "status">): Promise<Booking>;
    update(id: string, patch: Partial<Booking>): Promise<Booking>;
  };
  messages: {
    list(): Promise<ContactMessage[]>;
    add(m: Omit<ContactMessage, "id" | "createdAt" | "status">): Promise<ContactMessage>;
    update(id: string, patch: Partial<ContactMessage>): Promise<ContactMessage>;
  };
  subscribers: {
    list(): Promise<Subscriber[]>;
    /** returns false if the email was already on the list */
    add(email: string, source: string): Promise<boolean>;
    remove(id: string): Promise<void>;
  };
  outbox: {
    list(): Promise<OutboxEmail[]>;
    add(e: Omit<OutboxEmail, "id" | "createdAt">): Promise<OutboxEmail>;
  };
  stripeEvents: {
    /** returns false if this event was already handled */
    record(id: string, type: string): Promise<boolean>;
  };
}

/** Accounts and sessions. Separate from Repo because each driver keeps sessions differently. */
export interface AuthDriver {
  currentUser(): Promise<Customer | null>;
  signUp(input: { email: string; password: string; firstName: string; lastName: string; newsletter: boolean }): Promise<
    { ok: true; customer: Customer; needsConfirmation: boolean } | { ok: false; error: string }
  >;
  signIn(email: string, password: string): Promise<{ ok: true; customer: Customer } | { ok: false; error: string }>;
  signOut(): Promise<void>;
  /** returns the reset link for the local driver (it goes in the email); Supabase sends its own email */
  requestReset(email: string, origin: string): Promise<{ link: string | null }>;
  resetPassword(token: string, password: string): Promise<{ ok: true } | { ok: false; error: string }>;
  changePassword(customerId: string, current: string, next: string): Promise<{ ok: true } | { ok: false; error: string }>;
}
