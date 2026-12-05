import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Emblem, MaskIcon } from "@/components/ui/primitives";
import CheckoutForm from "@/components/bag/CheckoutForm";
import { WHATSAPP } from "@/content/product";
import { WHATSAPP_DISPLAY } from "@/content/bag";

export const metadata: Metadata = {
  title: "Checkout | Ishira",
  robots: { index: false },
};

/**
 * Figma 135:2188 — Checkout. A quiet page: its own small header and footer,
 * no main navigation, so nothing pulls the customer away mid-payment.
 */
export default function CheckoutPage() {
  return (
    <>
      {/* Figma 135:2189 */}
      <header className="container-x grid grid-cols-[1fr_auto_1fr] items-center gap-4 py-6">
        <Link href="/bag" className="t-ui group inline-flex items-center gap-2.5 justify-self-start text-[13px] text-ink">
          <MaskIcon src="/icons/back.svg" size={16} className="transition-transform duration-500 ease-(--ease-silk) group-hover:-translate-x-1" />
          <span className="link-u">Back to bag</span>
        </Link>
        <Link href="/" aria-label="Ishira — home" className="flex flex-col items-center gap-0.5">
          <span className="block w-[84px] md:w-[124px]">
            <Emblem priority sizes="124px" />
          </span>
          <span className="t-brand whitespace-nowrap text-[16px] md:text-[22px]">ISHIRA</span>
        </Link>
        <p className="inline-flex items-center gap-2 justify-self-end text-[13px] leading-[1.2] tracking-[0.01em] text-ink">
          <MaskIcon src="/icons/lock.svg" size={14} />
          <span className="hidden sm:inline">Secure checkout</span>
        </p>
      </header>

      <main>
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <CheckoutForm />
        </Suspense>
      </main>

      {/* Figma 135:2432 */}
      <footer className="container-x flex flex-col items-center gap-3 border-t border-ink/10 py-6 text-[12px] leading-[1.2] tracking-[0.01em] text-muted md:flex-row md:justify-between">
        <p>© 2026 Ishira</p>
        <p>
          Need help?{" "}
          <a href={WHATSAPP} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
        </p>
        <p className="flex gap-1.5">
          {["Shipping", "Returns", "Privacy", "Terms"].map((l, i) => (
            <span key={l} className="flex gap-1.5">
              {i > 0 && <span aria-hidden>·</span>}
              <Link href={`/policies/${l.toLowerCase()}`} className="hover:text-ink">
                {l}
              </Link>
            </span>
          ))}
        </p>
      </footer>
    </>
  );
}
