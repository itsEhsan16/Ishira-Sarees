import { Suspense } from "react";
import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import OrderConfirmed, { NoOrder, PaymentPending } from "@/components/bag/OrderConfirmed";
import { db } from "@/lib/data";
import { getUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Order confirmed | Ishira",
  robots: { index: false },
};

/** Figma 141:2267 — Order confirmed. */
export default function OrderConfirmedPage(props: PageProps<"/order-confirmed">) {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
          <ConfirmedOrder searchParams={props.searchParams} />
        </Suspense>
      </main>
      <Footer />
    </PageMotion>
  );
}

/** Shows the order to whoever has its private link, or to the customer it belongs to. */
async function ConfirmedOrder({ searchParams }: { searchParams: PageProps<"/order-confirmed">["searchParams"] }) {
  const sp = await searchParams;
  const id = typeof sp.order === "string" ? sp.order : "";
  const key = typeof sp.key === "string" ? sp.key : "";
  const [order, user] = await Promise.all([id ? db.orders.get(id) : null, getUser()]);
  const allowed = order && ((key && key === order.accessKey) || (user && (order.customerId === user.id || user.isAdmin)));
  if (!order || !allowed) return <NoOrder />;
  if (order.status === "pending") {
    if (sp.paying === "1" && order.paymentStatus !== "failed") return <PaymentPending number={order.number} />;
    return <NoOrder />;
  }
  return <OrderConfirmed order={order} signedIn={!!user} />;
}
