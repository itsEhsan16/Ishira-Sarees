import type { OrderStatus } from "@/lib/data/types";

/** Which status an order can move to next, from the admin. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["cancelled"],
  paid: ["processing", "shipped", "cancelled", "refunded"],
  processing: ["shipped", "cancelled", "refunded"],
  shipped: ["delivered", "refunded"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

/** Statuses that mean the order was paid and stock was taken. */
export const PAID_STATUS: OrderStatus[] = ["paid", "processing", "shipped", "delivered"];
