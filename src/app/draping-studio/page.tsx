import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import PageHero from "@/components/pages/PageHero";
import StudioInfo from "@/components/pages/StudioInfo";
import StudioBookingForm from "@/components/pages/StudioBookingForm";
import { studio } from "@/content/pages";

export const metadata: Metadata = {
  title: "Draping Studio | Ishira",
  description: studio.intro,
};

export default function DrapingStudioPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Draping studio", href: "/draping-studio" },
          ]}
          title={studio.title}
          intro={studio.intro}
        />
        <PageHero src={studio.hero} alt="A silk saree being draped" />

        {/* What a visit includes */}
        <section className="container-x" aria-labelledby="visit-title">
          <h2 id="visit-title" className="t-heading-l text-ink" data-split="lines">
            What happens at a visit
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3" data-stagger>
            {studio.steps.map((s) => (
              <li key={s.title} className="flex flex-col gap-3.5 rounded-[14px] border border-ink/15 px-7 py-8">
                <h3 className="t-title-card text-ink">{s.title}</h3>
                <p className="t-body-m text-muted">{s.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Booking */}
        <section id="book" className="container-x grid gap-14 py-section lg:grid-cols-[minmax(0,420fr)_minmax(0,760fr)] lg:gap-[clamp(40px,7vw,120px)]" aria-labelledby="book-title">
          <div className="flex flex-col gap-8 self-start">
            <h2 id="book-title" className="t-heading-l text-ink">
              Book a visit
            </h2>
            <p className="t-body-l text-muted">Pick a day and time. We&apos;ll confirm on WhatsApp.</p>
            <StudioInfo />
          </div>
          <div className="rounded-2xl bg-sand/35 p-6 sm:p-10">
            <StudioBookingForm />
          </div>
        </section>
      </main>
      <Footer />
    </PageMotion>
  );
}
