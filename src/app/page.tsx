import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Hero from "@/components/home/Hero";
import Promises from "@/components/home/Promises";
import ZariBorder from "@/components/home/ZariBorder";
import WovenWith from "@/components/home/WovenWith";
import Bestsellers from "@/components/home/Bestsellers";
import Intro from "@/components/home/Intro";
import Collections from "@/components/home/Collections";
import FindYourSaree from "@/components/home/FindYourSaree";
import Quote from "@/components/home/Quote";
import TheWeave from "@/components/home/TheWeave";
import MadeForEmirates from "@/components/home/MadeForEmirates";
import Guides from "@/components/home/Guides";
import Instagram from "@/components/home/Instagram";
import Newsletter from "@/components/home/Newsletter";
import Footer from "@/components/home/Footer";

/** Figma 77:1611 (layout), Aubergine theme — Ishira Home */
export default function Home() {
  return (
    <PageMotion>
      <Nav glide />
      <main>
        <Hero />
        <Promises />
        <div className="pt-section">
          <ZariBorder variant="zari" />
        </div>
        <WovenWith />
        <Bestsellers />
        <Intro />
        <Collections />
        <FindYourSaree />
        <Quote />
        <TheWeave />
        <MadeForEmirates />
        <Guides />
        <Instagram />
        <Newsletter />
      </main>
      <Footer />
    </PageMotion>
  );
}
