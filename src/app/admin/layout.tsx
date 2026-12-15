import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdminNav from "@/components/admin/AdminNav";
import SignOutButton from "@/components/account/SignOutButton";

export const metadata: Metadata = {
  title: { template: "%s · Ishira admin", default: "Ishira admin" },
  robots: { index: false, follow: false },
};

/** The admin area: a plain working layout, separate from the shop's header and footer. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-sand/25">
      <header className="flex items-center justify-between gap-4 border-b border-ink/10 bg-bg px-5 py-3.5 lg:px-8">
        <Link href="/admin" className="flex items-baseline gap-3">
          <span className="t-brand text-[18px]">ISHIRA</span>
          <span className="text-[12px] text-muted">Admin</span>
        </Link>
        <div className="flex items-center gap-4 text-[13px]">
          <Link href="/" className="text-ink underline underline-offset-4 hover:text-primary">
            View shop
          </Link>
          <SignOutButton className="text-muted hover:text-ink" />
        </div>
      </header>
      <div className="grid gap-6 px-5 py-6 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-8">
        <Suspense fallback={<div className="h-10" />}>
          <AdminNav />
        </Suspense>
        <main className="min-w-0">
          <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-ink/5" aria-busy="true" />}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}
