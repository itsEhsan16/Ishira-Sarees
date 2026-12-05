import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import OrderConfirmed from "@/components/bag/OrderConfirmed";

export const metadata: Metadata = {
  title: "Order confirmed | Ishira",
  robots: { index: false },
};

/** Figma 141:2267 — Order confirmed. */
export default function OrderConfirmedPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <OrderConfirmed />
      </main>
      <Footer />
    </PageMotion>
  );
}
