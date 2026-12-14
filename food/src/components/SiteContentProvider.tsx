"use client";

import { createContext, useCallback, useContext } from "react";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/site-content";
import { withCardText } from "@/lib/product-content";

const SiteContentContext = createContext<SiteContent>(DEFAULT_CONTENT);

export const SiteContentProvider = ({ content, children }: { content: SiteContent; children: React.ReactNode }) => (
  <SiteContentContext.Provider value={content}>{children}</SiteContentContext.Provider>
);

/** Storefront texts: the built-in defaults with the admin's edits (/admin/content) on top. */
export const useSiteContent = () => useContext(SiteContentContext);

/** Card copy for a product id, with the admin's edits. */
export const useProductContent = () => {
  const { productCards } = useSiteContent();
  return useCallback((productId: string) => withCardText(productId, productCards.items), [productCards]);
};
