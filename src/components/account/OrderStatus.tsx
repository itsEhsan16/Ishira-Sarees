import type { OrderStatus } from "@/lib/data/types";

const label: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Confirmed",
  processing: "Being packed",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const statusLabel = (s: OrderStatus) => label[s];

/** A small coloured pill for an order's status. */
export default function OrderStatusPill({ status }: { status: OrderStatus }) {
  const tone =
    status === "delivered"
      ? "bg-ink text-bg"
      : status === "shipped"
        ? "bg-primary text-bg"
        : status === "cancelled" || status === "refunded"
          ? "bg-oxblood/10 text-oxblood"
          : status === "pending"
            ? "bg-ink/8 text-muted"
            : "bg-gold/20 text-ink";
  return <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-[12px] tracking-[0.01em] ${tone}`}>{label[status]}</span>;
}
