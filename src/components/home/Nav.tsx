"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/content/home";
import { Emblem } from "@/components/ui/primitives";
import { useLenis } from "@/components/motion/SmoothScroll";
import { useBag } from "@/components/bag/BagProvider";

/**
 * Section / Nav — a fixed header bar: links left, compact logo (emblem +
 * ISHIRA) centred, actions right. Looks the same at the top of the page and
 * while scrolling. `tagline` shows the small tagline row under the bar.
 */
export default function Nav({ tagline = true }: { tagline?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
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
      <header className="fixed inset-x-0 top-0 z-40 h-[72px] border-b border-ink/10 bg-bg" data-hero-nav>
        <nav className="container-x t-nav relative flex h-full items-center justify-between text-ink" aria-label="Primary">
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
            {nav.actions.map((l, i) => (
              <li key={l.label} className={i < 2 ? "hidden md:block" : ""}>
                <Link href={l.href} className="link-u" aria-current={pathname === l.href ? "page" : undefined}>
                  {label(l)}
                </Link>
              </li>
            ))}
          </ul>

          {/* Compact logo, centred in the bar (emblem 46px tall, 34px on phones) */}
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
        </nav>
      </header>

      {/* Space under the fixed bar, then the tagline */}
      {!tagline && <div aria-hidden className="h-[72px]" />}
      <div className={`container-x pb-2 pt-[calc(72px+20px)] ${tagline ? "" : "hidden"}`}>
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
