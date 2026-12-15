import Image from "@/components/ui/SmartImage";
import Link from "next/link";
import type { ReactNode } from "react";

type Crumb = { label: string; href: string };

/**
 * Page header used by every inner page: breadcrumb, large title, short intro
 * and an optional small illustration — the same block as the Shop, Collections
 * and Journal headers (Figma 101:1777 / 103:1934 / 109:1981).
 */
export default function PageHeader({
  crumbs,
  title,
  intro,
  illustration,
  children,
  reveal = true,
}: {
  crumbs: Crumb[];
  title: string;
  intro?: ReactNode;
  illustration?: { src: string; w: number; h: number };
  children?: ReactNode;
  /** false when the header renders after the page's motion is set up (client-only pages) */
  reveal?: boolean;
}) {
  return (
    <section className="container-x flex flex-col gap-5 pb-10 pt-section" aria-labelledby="page-title">
      <nav aria-label="Breadcrumb" className="t-label text-muted">
        <ol className="flex flex-wrap gap-3">
          {crumbs.map((c, i) => (
            <li key={c.href} className="flex gap-3">
              {i > 0 && <span aria-hidden>/</span>}
              {i === crumbs.length - 1 ? (
                <span aria-current="page">{c.label}</span>
              ) : (
                <Link href={c.href} className="link-u">
                  {c.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-6">
          <h1 id="page-title" className="t-display-xl text-ink" data-split={reveal ? "lines" : undefined}>
            {title}
          </h1>
          {illustration && (
            <div className="relative hidden w-[clamp(70px,7vw,100px)] shrink-0 sm:block" style={{ aspectRatio: `${illustration.w}/${illustration.h}` }}>
              <Image src={illustration.src} alt="" fill sizes="100px" className="object-contain" />
            </div>
          )}
        </div>
        {intro && (
          <p className="t-body-l max-w-[420px] text-muted" data-reveal={reveal ? "" : undefined}>
            {intro}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}
