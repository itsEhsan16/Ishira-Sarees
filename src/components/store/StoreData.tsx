import type { ReactNode } from "react";
import { getCatalogue, getCategories, getPublicSettings } from "@/lib/catalogue";
import StoreProvider from "./StoreProvider";

/** Loads the (cached) catalogue once in the root layout and hands it to the browser. */
export default async function StoreData({ children }: { children: ReactNode }) {
  const [products, categories, settings] = await Promise.all([getCatalogue(), getCategories(), getPublicSettings()]);
  return (
    <StoreProvider products={products} categories={categories} settings={settings}>
      {children}
    </StoreProvider>
  );
}
