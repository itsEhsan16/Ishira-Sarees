"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CatalogueItem, Category, PublicSettings } from "@/lib/data/types";

type Store = {
  products: CatalogueItem[];
  categories: Category[];
  settings: PublicSettings;
  find: (slug: string) => CatalogueItem | undefined;
};

const Ctx = createContext<Store | null>(null);

/** Live catalogue, collections and prices from the server, for client components. */
export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore must be used inside <StoreProvider>");
  return c;
};

export default function StoreProvider({
  products,
  categories,
  settings,
  children,
}: Omit<Store, "find"> & { children: ReactNode }) {
  const value = useMemo<Store>(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return { products, categories, settings, find: (s) => bySlug.get(s) };
  }, [products, categories, settings]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
