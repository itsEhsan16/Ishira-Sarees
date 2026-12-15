import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import PageMotion from "@/components/motion/PageMotion";
import Nav from "@/components/home/Nav";
import Footer from "@/components/home/Footer";
import PageHeader from "@/components/ui/PageHeader";
import SignOutButton from "./SignOutButton";

const links = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/profile", label: "Profile" },
];

/** Frame for the signed-in account pages: header, side links, content. */
export default function AccountShell({ title, active, children, intro }: { title: string; active: string; intro?: string; children: ReactNode }) {
  return (
    <PageMotion>
      <Nav tagline={false} />
      <main className="min-h-[70vh]">
        <PageHeader
          crumbs={[
            { label: "Home", href: "/" },
            { label: "Account", href: "/account" },
            ...(active === "/account" ? [] : [{ label: title, href: active }]),
          ]}
          title={title}
          intro={intro}
        />
        <div className="container-x grid gap-10 pb-section md:grid-cols-[200px_minmax(0,1fr)] md:gap-14">
          <nav aria-label="Account" className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={l.href === active ? "page" : undefined}
                className={`t-ui whitespace-nowrap rounded-full px-4 py-2.5 transition-colors md:rounded-lg ${
                  l.href === active ? "bg-ink text-bg" : "text-ink hover:bg-ink/6"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <SignOutButton className="t-ui whitespace-nowrap rounded-full px-4 py-2.5 text-left text-muted hover:bg-ink/6 hover:text-ink md:mt-4 md:rounded-lg" />
          </nav>
          <div className="min-w-0">
            <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-sand/40" aria-busy="true" />}>{children}</Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </PageMotion>
  );
}
