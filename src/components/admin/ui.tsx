import Link from "next/link";
import type { ReactNode } from "react";

export const th = "px-3 py-2.5 text-left text-[12px] font-normal tracking-[0.01em] text-muted";
export const td = "px-3 py-3 align-middle text-[14px] text-ink";
export const smallBtn = "rounded-full border border-ink/25 px-3.5 py-1.5 text-[13px] text-ink transition-colors hover:border-ink/60 disabled:opacity-50";
export const darkBtn = "rounded-full bg-primary px-4 py-2 text-[13px] text-bg transition-colors hover:bg-dark disabled:opacity-50";

export function AdminTitle({ title, action, sub }: { title: string; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-serif text-[30px] leading-[1.15] text-ink">{title}</h1>
        {sub && <p className="text-[13px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, children, action, className = "" }: { title?: string; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-ink/12 bg-white/60 p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title && <h2 className="t-label text-gold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-ink/12 bg-white/60 p-5">
      <span className="text-[12px] tracking-[0.01em] text-muted">{label}</span>
      <span className="font-serif text-[28px] leading-[1.1] text-ink">{value}</span>
      {note && <span className="text-[12px] text-muted">{note}</span>}
    </div>
  );
}

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/12 bg-white/60">
      <table className="w-full min-w-[640px] border-collapse [&_tbody_tr]:border-t [&_tbody_tr]:border-ink/8">{children}</table>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-ink/20 px-5 py-10 text-center text-[14px] text-muted">{children}</p>;
}

export function Tabs({ items, active }: { items: { label: string; href: string; count?: number }[]; active: string }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${t.href === active ? "bg-ink text-bg" : "border border-ink/20 text-ink hover:border-ink/50"}`}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 opacity-60">{t.count}</span>}
        </Link>
      ))}
    </div>
  );
}

export const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dubai" });
