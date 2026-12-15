import type { Metadata } from "next";
import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import ZariBorder from "@/components/home/ZariBorder";
import OccasionCta from "@/components/collections/OccasionCta";
import PageHeader from "@/components/ui/PageHeader";
import ProductCard from "@/components/ui/ProductCard";
import { ArrowLink } from "@/components/ui/primitives";
import { collectionAnchors, collectionFeatures, collectionProducts, getCollection } from "@/content/collections";
import { getCatalogue } from "@/lib/catalogue";

// Every slug is prerendered below. Render the whole page at once (no streamed
// part) so the scroll reveals in PageMotion find all their elements.
export const instant = false;

export function generateStaticParams() {
  return collectionAnchors().map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const f = getCollection(await getCatalogue(), (await props.params).slug);
  if (!f) return {};
  return {
    title: `${f.title} Kanjivaram Sarees | Ishira`,
    description: `${f.tagline} ${f.body}`,
    openGraph: { title: `${f.title} | Ishira`, images: [f.image] },
  };
}

/**
 * One collection: header, the collection story (as on /collections),
 * every saree in it, links to the other two collections, then the occasion CTA.
 */
export default async function CollectionPage(props: PageProps<"/collections/[slug]">) {
  const catalogue = await getCatalogue();
  const f = getCollection(catalogue, (await props.params).slug);
  if (!f) notFound();
  const products = collectionProducts(catalogue, f.id);
  const others = collectionFeatures(catalogue).filter((o) => o.id !== f.id);

  return (
    <PageMotion>
      <Nav tagline={false} />
      <main>
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Collections", href: "/collections" },
            { label: f.title, href: f.page },
          ]}
          title={f.title}
          intro={f.tagline}
          illustration={f.motif}
        />
        <ZariBorder variant="zari-footer" />

        {/* Story */}
        <section className="container-x pt-section" aria-label={`About ${f.title}`}>
          <div className="grid gap-10 md:grid-cols-[minmax(0,720fr)_minmax(0,520fr)] md:items-center md:gap-[clamp(40px,6.67vw,96px)]">
            <div data-clip className="relative aspect-[720/560] overflow-hidden rounded-2xl">
              <Image src={f.image} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex max-w-[520px] flex-col items-start gap-[22px]" data-stagger>
              <p className="t-label text-gold">Collection</p>
              <p className="font-serif text-[clamp(26px,2.3vw,34px)] italic leading-[1.15] text-primary">{f.tagline}</p>
              <p className="t-body-l text-muted">{f.body}</p>
              <dl className="t-ui w-full">
                {f.specs.map((s) => (
                  <div key={s.label} className="flex justify-between gap-4 border-t border-ink/15 py-3">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="text-right text-ink">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Every saree */}
        <section className="container-x pt-section" aria-labelledby="collection-sarees">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 id="collection-sarees" className="t-heading-l text-ink">
              {f.count} {f.title.toLowerCase()} sarees
            </h2>
            <ArrowLink href={f.href}>Filter in Shop</ArrowLink>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
            {products.map((p, i) => (
              <li key={p.slug}>
                <ProductCard product={p} priority={i < 4} />
              </li>
            ))}
          </ul>
        </section>

        {/* Other collections */}
        <section className="container-x py-section" aria-labelledby="other-collections">
          <h2 id="other-collections" className="t-heading-l text-ink">
            Other collections
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {others.map((o) => (
              <li key={o.id}>
                <Link href={o.page} className="group flex flex-col gap-4">
                  <span className="relative block aspect-[660/420] overflow-hidden rounded-2xl bg-sand">
                    <Image
                      src={o.image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1.4s] ease-(--ease-silk) group-hover:scale-[1.05]"
                    />
                  </span>
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-display text-[clamp(32px,2.8vw,40px)] leading-none tracking-[0.01em] text-ink transition-colors group-hover:text-primary">
                      {o.title}
                    </span>
                    <span className="t-ui whitespace-nowrap text-muted">{o.count} sarees</span>
                  </span>
                  <span className="t-body-m text-muted">{o.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <OccasionCta />
      </main>
      <Footer />
    </PageMotion>
  );
}
