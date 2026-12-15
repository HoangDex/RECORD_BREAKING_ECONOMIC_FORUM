"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteSettings } from "../types/site-settings.types";

const SiteBrandContext = createContext<SiteSettings["brand"] | undefined>(undefined);

export function SiteBrandProvider({ brand, children }: { brand: SiteSettings["brand"]; children: ReactNode }) {
  return <SiteBrandContext.Provider value={brand}>{children}</SiteBrandContext.Provider>;
}

export function useSiteBrand() {
  return useContext(SiteBrandContext);
}
