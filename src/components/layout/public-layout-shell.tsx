"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";
import { LanguageProvider } from "@/features/i18n/client";
import { ScrollProgressBar } from "@/components/animations";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

interface PublicLayoutShellProps {
  children: React.ReactNode;
  settings: SiteSettings;
}

/**
 * Shell bọc Layout phân định ranh giới giữa Website công khai và Admin CMS/Auth.
 * Đảm bảo Header và Footer của Website công khai không bao bọc / lồng ghép vào giao diện Admin.
 */
export function PublicLayoutShell({ children, settings }: PublicLayoutShellProps) {
  const pathname = usePathname();

  const isAdminOrAuth =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register");

  if (isAdminOrAuth) {
    return <>{children}</>;
  }

  return (
    <LanguageProvider>
      <ScrollProgressBar />
      <Header settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </LanguageProvider>
  );
}
