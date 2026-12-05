import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import StudioInfo from "@/components/pages/StudioInfo";
import ContactForm from "@/components/pages/ContactForm";
import { ArrowLink } from "@/components/ui/primitives";
import { contact } from "@/content/pages";

export const metadata: Metadata = {
  title: "Contact | Ishira",
  description: contact.intro,
};

export default function ContactPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Contact", href: "/contact" },
          ]}
          title={contact.title}
          intro={contact.intro}
        />
        <section className="container-x grid gap-14 pb-section pt-6 lg:grid-cols-[minmax(0,420fr)_minmax(0,760fr)] lg:gap-[clamp(40px,7vw,120px)]">
          <div className="flex flex-col gap-10 self-start">
            <StudioInfo />
            <ArrowLink href="/draping-studio">Book a studio visit</ArrowLink>
          </div>
          <div className="rounded-2xl bg-sand/35 p-6 sm:p-10">
            <h2 className="mb-6 font-serif text-[28px] leading-[1.2] text-ink">Send us a message</h2>
            <ContactForm />
          </div>
        </section>
      </main>
      <Footer />
    </PageMotion>
  );
}
