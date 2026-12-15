"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { nav } from "@/content/home";
import { Emblem } from "@/components/ui/primitives";
import { useLenis } from "@/components/motion/SmoothScroll";
import { useBag } from "@/components/bag/BagProvider";

/**
 * Section / Nav — a fixed header bar: links left, logo centred, actions right.
 * `tagline` shows the small tagline row under the bar.
 * `glide` (homepage): the logo starts large and stacked under a clear bar, and
 * PageMotion glides it into the compact centred logo as you scroll
 * ([data-brand-*]). Other pages show the compact logo straight away.
 */
const noop = () => () => {};

export default function Nav({ tagline = true, glide = false }: { tagline?: boolean; glide?: boolean }) {
  const [open, setOpen] = useState(false);
  // Read the path in the browser only. usePathname() would make every page with
  // a dynamic segment wait for the URL before it can prerender. Nav sits inside
  // each page, so it mounts again on every page change.
  const pathname = useSyncExternalStore(noop, () => window.location.pathname, () => null);
  const lenis = useLenis();
  const { count } = useBag();
  // "Bag" shows a live count, e.g. "Bag (2)".
  const label = (l: { label: string; href: string }) => (l.href === "/bag" ? `${l.label} (${count})` : l.label);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open, lenis]);

  return (
    <>
      {/* Fixed bar */}
      {/* A solid bar in the theme colour on every page; the logo sits on the light page below it. */}
      <header className="fixed inset-x-0 top-0 z-40 h-[72px] bg-primary" data-hero-nav>
        <nav className="container-x t-nav relative flex h-full items-center justify-between text-ivory" aria-label="Primary">
          <ul className="hidden gap-7 md:flex" data-hero-links>
            {nav.links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="link-u aria-[current=page]:bg-size-[100%_1px]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
            data-hero-links
          >
            Menu
          </button>
          <ul className="flex gap-7" data-hero-links>
            {nav.actions.map((l) => (
              // phones show only the bag; the rest are in the menu
              <li key={l.label} className={l.href === "/bag" ? "" : "hidden md:block"}>
                <Link href={l.href} className="link-u" aria-current={pathname === l.href ? "page" : undefined}>
                  {label(l)}
                </Link>
              </li>
            ))}
          </ul>

          {/* Compact logo, centred in the bar (emblem 46px tall, 34px on phones) */}
          {!glide && (
          <Link
            href="/"
            aria-label="Ishira — home"
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 md:gap-3"
          >
            <span className="block w-[58px] md:w-[78px]" data-brand-in>
              <Emblem priority sizes="78px" />
            </span>
            <span className="t-brand whitespace-nowrap text-[20px] md:text-[30px]" data-brand-in>
              ISHIRA
            </span>
          </Link>
          )}
        </nav>
      </header>

      {/* Large brand (homepage) — fixed once JS runs, scrolls away without it */}
      {glide && (
        <div className="brand-layer pointer-events-none inset-x-0 top-[96px] z-50 flex flex-col items-center gap-[7px]" data-hero-nav>
          <Link
            href="/"
            aria-label="Ishira — home"
            className="pointer-events-auto block w-[min(231px,44vw)] origin-top-left will-change-transform"
            data-brand-emblem
          >
            <div data-brand-in>
              <Emblem priority sizes="(min-width: 768px) 231px, 44vw" />
            </div>
          </Link>
          <Link href="/" tabIndex={-1} aria-hidden className="pointer-events-auto block origin-top-left will-change-transform" data-brand-word>
            <p className="t-brand whitespace-nowrap text-[clamp(31px,4.08vw,58.8px)]" data-brand-in>
              ISHIRA
            </p>
          </Link>
        </div>
      )}

      {/* Space under the fixed bar, then the tagline */}
      {!tagline && <div aria-hidden className="h-[72px]" />}
      <div className={`container-x pb-2 ${glide ? "" : "pt-[calc(72px+20px)]"} ${tagline ? "" : "hidden"}`}>
        {/* room for the large brand */}
        {glide && <div aria-hidden className="h-[calc(96px+min(231px,44vw)*920/1565+7px+clamp(31px,4.08vw,58.8px)+4px)]" />}
        <div className="t-label flex w-full flex-col items-center gap-2 text-center text-primary md:flex-row md:justify-between md:text-left">
          <p data-hero-tag="left">{nav.taglineLeft}</p>
          <p data-hero-tag="right">{nav.taglineRight}</p>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-[60] flex flex-col bg-footer px-5 pb-10 pt-6 text-bg transition-[clip-path] duration-700 ease-(--ease-silk) md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        inert={!open}
      >
        <div className="t-nav flex justify-between">
          <span className="t-label text-gold">(Menu)</span>
          <button type="button" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <ul className="mt-16 flex flex-col gap-5">
          {[...nav.links, ...nav.actions].map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)} className="t-display-xl block text-[44px]">
                {label(l)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
