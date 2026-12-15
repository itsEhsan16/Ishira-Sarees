"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Sarees" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/coupons", label: "Codes & gift cards" },
  { href: "/admin/bookings", label: "Studio visits" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/outbox", label: "Sent emails" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav() {
  const path = usePathname();
  const isActive = (href: string) => (href === "/admin" ? path === href : path === href || path.startsWith(`${href}/`));
  return (
    <nav aria-label="Admin" className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={isActive(l.href) ? "page" : undefined}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-[14px] transition-colors ${isActive(l.href) ? "bg-ink text-bg" : "text-ink hover:bg-ink/6"}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
