import { Suspense } from "react";
import type { Metadata } from "next";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import SearchView from "@/components/search/SearchView";
import { search } from "@/content/pages";

export const metadata: Metadata = {
  title: "Search | Ishira",
  robots: { index: false },
};

export default function SearchPage() {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="min-h-[70vh]">
        <PageHeader crumbs={[{ label: "Home", href: "/" }, { label: "Search", href: "/search" }]} title={search.title} intro={search.intro} />
        <Suspense fallback={<div className="min-h-[40vh]" aria-busy="true" />}>
          <SearchView />
        </Suspense>
      </main>
      <Footer />
    </PageMotion>
  );
}
