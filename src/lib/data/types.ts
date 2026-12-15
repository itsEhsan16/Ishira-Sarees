// Shared data types for the store. They follow ProjectSpecification.md §9, so the
// local JSON driver and the Supabase driver return exactly the same shapes.

export type ProductStatus = "draft" | "active" | "archived";
export type OrderStatus = "pending" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "processing" | "succeeded" | "failed" | "refunded";
export type DiscountType = "percent" | "fixed";
export type DeliveryMethod = "standard" | "same-day";
export type Wrap = "tissue" | "box";

export const EMIRATES = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"] as const;

export type GalleryImage = { src: string; alt: string };
export type Spec = { label: string; value: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** "Arakku red · Peacock border" — the card line */
  detail: string;
  /** "Red silk saree with a gold peacock border" — the product page subtitle */
  tagline: string;
  /** short summary, also the meta description fallback */
  description: string;
  /** longer story text (plain paragraphs) */
  story: string;
  priceAed: number;
  tag?: string;
  image: string;
  hoverImage?: string;
  imagePosition?: string;
  gallery: GalleryImage[];
  categories: string[];
  colour: string;
  colourName: string;
  motif: string;
  occasion: string[];
  weave: string;
  specs: Spec[];
  stock: number;
  lowStockThreshold: number;
  soldCount: number;
  status: ProductStatus;
  isFeatured: boolean;
  /** featured / shop order, lower first */
  rank: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
};

/** What a product card, the bag and the shop filters need. Sent to the browser. */
export type CatalogueItem = Pick<
  Product,
  | "slug"
  | "name"
  | "detail"
  | "priceAed"
  | "tag"
  | "image"
  | "hoverImage"
  | "imagePosition"
  | "categories"
  | "colour"
  | "motif"
  | "occasion"
  | "weave"
  | "rank"
  | "stock"
  | "isFeatured"
  | "lowStockThreshold"
>;

export type Category = { id: string; label: string; description: string; sortOrder: number };

export type Customer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  newsletter: boolean;
  isAdmin: boolean;
  createdAt: string;
};

export type Address = {
  id: string;
  customerId: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  building: string;
  apartment: string;
  area: string;
  emirate: string;
  isDefault: boolean;
};

/** One line in a bag. Sarees are one of a kind, so there is no quantity. */
export type SareeItem = { kind?: "saree"; slug: string; tailored: boolean };
export type GiftCardItem = {
  kind: "gift-card";
  id: string;
  amount: number;
  to: string;
  email: string;
  from: string;
  message: string;
  /** ISO date to send it; empty = straight away */
  date: string;
};
export type BagItem = SareeItem | GiftCardItem;

export type Quote = {
  subtotal: number;
  wrap: number;
  delivery: number;
  discount: number;
  /** paid with a gift card */
  giftCard: number;
  total: number;
  /** VAT included in the total (prices include VAT) */
  vat: number;
};

export type OrderLine = {
  kind: "saree" | "gift-card";
  /** saree slug, or the gift card line id */
  slug: string;
  name: string;
  note: string;
  image: string | null;
  price: number;
  tailored?: boolean;
  /** gift card details, kept so the card can be issued once paid */
  gift?: GiftCardItem;
};

export type OrderAddress = { building: string; apartment: string; area: string; emirate: string };

export type OrderGift = {
  wrap: Wrap;
  name: string;
  date: string;
  message: string;
  hidePrices: boolean;
  otherAddress: string;
};

export type StatusChange = { from: OrderStatus | null; to: OrderStatus; note: string; at: string; by: string };

export type Order = {
  id: string;
  number: string;
  /** lets a guest open their confirmation page */
  accessKey: string;
  customerId: string | null;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: OrderAddress;
  delivery: DeliveryMethod;
  gift: OrderGift | null;
  lines: OrderLine[];
  couponCode: string | null;
  giftCardCode: string | null;
  quote: Quote;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: "card" | "apple-pay";
  paymentProvider: "test" | "stripe";
  paymentRef: string | null;
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  invoiceNumber: string | null;
  notes: string;
  history: StatusChange[];
  createdAt: string;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
};

export type NewOrder = Omit<
  Order,
  | "id"
  | "number"
  | "accessKey"
  | "status"
  | "paymentStatus"
  | "paymentRef"
  | "carrier"
  | "trackingNumber"
  | "trackingUrl"
  | "invoiceNumber"
  | "history"
  | "createdAt"
  | "paidAt"
  | "shippedAt"
  | "deliveredAt"
>;

export type Coupon = {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  active: boolean;
  startsAt: string | null;
  expiresAt: string | null;
  minOrderAed: number;
  usageLimit: number | null;
  usedCount: number;
  createdAt: string;
};

export type GiftCard = {
  id: string;
  code: string;
  amount: number;
  balance: number;
  to: string;
  email: string;
  from: string;
  message: string;
  sendOn: string;
  orderId: string | null;
  sentAt: string | null;
  createdAt: string;
};

export type StoreSettings = {
  standardDeliveryAed: number;
  sameDayAed: number;
  giftBoxAed: number;
  tailoringAed: number;
  /** free standard delivery at or over this saree subtotal; 0 = always free */
  freeDeliveryOverAed: number;
  defaultLowStock: number;
  vatRate: number;
  contactEmail: string;
  whatsapp: string;
  seller: { legalName: string; address: string; trn: string; phone: string; email: string };
};

/** The settings the browser may see (prices shown in the bag before checkout). */
export type PublicSettings = Pick<
  StoreSettings,
  "standardDeliveryAed" | "sameDayAed" | "giftBoxAed" | "tailoringAed" | "freeDeliveryOverAed" | "whatsapp" | "vatRate"
>;

export type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  reason: string;
  guests: string;
  notes: string;
  status: "new" | "confirmed" | "done" | "cancelled";
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  orderNumber: string;
  message: string;
  status: "new" | "replied";
  createdAt: string;
};

export type Subscriber = { id: string; email: string; source: string; createdAt: string };

export type OutboxEmail = {
  id: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: string;
  createdAt: string;
};

export type OrderFilter = { status?: OrderStatus | "all"; q?: string; from?: string; to?: string };

export type SalesSummary = {
  orders: number;
  revenue: number;
  averageOrder: number;
  top: { slug: string; name: string; sold: number; revenue: number }[];
};
