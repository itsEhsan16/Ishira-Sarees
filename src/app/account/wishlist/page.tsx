import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import WishlistView from "@/components/account/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist | Ishira",
  robots: { index: false },
};

export default function WishlistPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="min-h-[70vh]">
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Wishlist", href: "/account/wishlist" },
          ]}
          title="Wishlist"
          intro="Sarees you've saved. Every saree is one of a kind, so add it to your bag when you're ready."
        />
        <WishlistView />
      </main>
      <Footer />
    </PageMotion>
  );
}
