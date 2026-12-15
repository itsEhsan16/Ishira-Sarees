"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { quickUpdateProduct } from "@/app/actions/admin";

/** Stock number and featured switch, editable right in the product list. */
export function StockInput({ id, stock }: { id: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [pending, start] = useTransition();
  const router = useRouter();
  const save = () => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0 || n === stock) return setValue(String(stock));
    start(async () => {
      await quickUpdateProduct(id, { stock: n });
      router.refresh();
    });
  };
  return (
    <input
      type="number"
      min={0}
      value={value}
      aria-label="Stock"
      onChange={(e) => setValue(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
      disabled={pending}
      className={`w-16 rounded-md border border-ink/20 bg-bg px-2 py-1 text-[14px] ${Number(value) === 0 ? "text-oxblood" : "text-ink"}`}
    />
  );
}

export function FeaturedToggle({ id, on }: { id: string; on: boolean }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Featured on the homepage"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await quickUpdateProduct(id, { isFeatured: !on });
          router.refresh();
        })
      }
      className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-primary" : "bg-ink/20"} disabled:opacity-50`}
    >
      <span className={`absolute top-[3px] size-[14px] rounded-full bg-bg transition-[left] ${on ? "left-[19px]" : "left-[3px]"}`} />
    </button>
  );
}
