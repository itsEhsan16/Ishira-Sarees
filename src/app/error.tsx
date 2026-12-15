"use client";

import Link from "next/link";
import { useEffect } from "react";
import { outlineBtnSm, primaryBtnSm } from "@/components/ui/form";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="container-x flex min-h-[80vh] flex-col items-center justify-center gap-[18px] py-24 text-center">
      <p className="t-label text-gold">Something went wrong</p>
      <h1 className="font-display text-[clamp(40px,4vw,56px)] leading-none text-ink">Sorry, that didn&apos;t load</h1>
      <p className="t-body-l max-w-[520px] text-muted">Please try again. If it keeps happening, contact us and we&apos;ll help.</p>
      <div className="flex flex-wrap justify-center gap-3.5">
        <button type="button" onClick={() => retry()} className={primaryBtnSm}>
          Try again
        </button>
        <Link href="/contact" className={outlineBtnSm}>
          Contact us
        </Link>
      </div>
    </main>
  );
}
