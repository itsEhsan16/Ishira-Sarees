import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import GiftCardForm from "@/components/gift-cards/GiftCardForm";
import { giftCards } from "@/content/pages";

export const metadata: Metadata = {
  title: "Gift Cards | Ishira",
  description: giftCards.intro,
};

export default function GiftCardsPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Gift cards", href: "/gift-cards" },
          ]}
          title={giftCards.title}
          intro={giftCards.intro}
        />
        <section className="container-x pb-section pt-4">
          <GiftCardForm />
        </section>
      </main>
      <Footer />
    </PageMotion>
  );
}
