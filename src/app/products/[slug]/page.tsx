import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import ProductCard from "@/components/ui/ProductCard";
import ProductGallery from "@/components/product/ProductGallery";
import ProductInfo from "@/components/product/ProductInfo";
import WovenDetails from "@/components/product/WovenDetails";
import { relatedTo, toDetail } from "@/content/product";
import { getActiveProduct, getCatalogue, getCategories } from "@/lib/catalogue";

export async function generateStaticParams() {
  return (await getCatalogue()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getActiveProduct(slug);
  if (!p) return {};
  return {
    title: p.seoTitle || `${p.name} — ${p.tagline} | Ishira`,
    description: p.seoDescription || `${p.description} Delivered across the UAE.`,
    openGraph: { images: [p.image] },
  };
}

/**
 * Figma 105:1925 — Ishira — Product (template for every saree).
 * The header and footer are the instant shell; everything that depends on the
 * URL (`params`) streams in behind <Suspense>, as Next 16 recommends.
 */
export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <ProductBody params={props.params} />
        </Suspense>
      </main>
      <Footer />
    </PageMotion>
  );
}

// No data-reveal / data-split here: this part can stream in after the page's
// motion has been set up, so it must render fully visible on its own.
async function ProductBody({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const [stored, categories, catalogue] = await Promise.all([getActiveProduct(slug), getCategories(), getCatalogue()]);
  if (!stored) notFound();
  const p = toDetail(stored, categories);
  const related = relatedTo(p, catalogue);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.gallery.map((g) => g.src),
    sku: p.slug,
    brand: { "@type": "Brand", name: "Ishira" },
    offers: {
      "@type": "Offer",
      priceCurrency: "AED",
      price: p.priceAed,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    },
  };

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: p.categoryLabel, href: `/shop?category=${p.categoryId}` },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="container-x flex flex-col gap-7 pt-8" aria-label={p.name}>
        <nav aria-label="Breadcrumb" className="t-label text-muted">
          <ol className="flex flex-wrap gap-3">
            {crumbs.map((c) => (
              <li key={c.href} className="flex gap-3">
                <Link href={c.href} className="link-u">
                  {c.label}
                </Link>
                <span aria-hidden>/</span>
              </li>
            ))}
            <li aria-current="page">{p.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-[auto_minmax(0,480px)] lg:justify-between lg:gap-[clamp(40px,5vw,72px)]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductGallery images={p.gallery} name={p.name} />
          </div>
          <ProductInfo product={p} />
        </div>
      </section>

      <WovenDetails items={p.woven} />

      {related.length > 0 && (
        <section className="container-x pb-section pt-section" aria-labelledby="related-title">
          <div className="flex items-end justify-between gap-6">
            <h2 id="related-title" className="t-heading-l text-ink">
              You may also like
            </h2>
            <Link href={`/shop?category=${p.categoryId}`} className="t-ui whitespace-nowrap text-ink underline underline-offset-4">
              View all {p.categoryLabel.toLowerCase()}
            </Link>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <li key={r.slug}>
                <ProductCard product={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
