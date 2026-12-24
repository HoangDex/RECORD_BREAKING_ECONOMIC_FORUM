"use client";

import { useState, useEffect } from "react";
import Link from "@/components/ui/app-link";
import { HefIcon } from "@/components/icons";
import { usePathname } from "next/navigation";
import { Menu, X, Globe, ArrowRight, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandLogo } from "@/components/icons";
import { cn } from "@/lib/utils";
import { TranslatedText, useLanguage, useTranslationPending } from "@/features/i18n/client";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

export function Header({ settings, previewPath }: { settings: SiteSettings; previewPath?: string }) {
  const currentPath = usePathname();
  const pathname = previewPath ?? currentPath;
  const [mobileMenu, setMobileMenu] = useState<"unopened" | "open" | "closed">("unopened");
  const mobileMenuOpen = mobileMenu === "open";
  const language = useLanguage();
  const locale = language?.locale ?? "vi";
  const toggleLocale = language?.toggleLocale;
  const t = (text: string) => language?.t(text) ?? text;
  const isTranslating = useTranslationPending();
  const langLabel = locale === "vi" ? "VI" : "EN";
  const languageActionLabel = locale === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt";
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isHome = pathname === "/";
  const isTransparent = isHome && !isScrolled;
  const currentNavigation = (href: string) => {
    if (!href.startsWith("/")) return undefined;
    const [path] = href.split(/[?#]/, 1);
    if (pathname === path) return "page";
    if (path !== "/" && pathname.startsWith(path + "/")) return "location";
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isTransparent
          ? "bg-card/40 backdrop-blur-xs border-b border-brand-header-divider/60 shadow-none"
          : "bg-card/95 backdrop-blur-md border-b border-brand-header-divider shadow-xs"
      }`}
    >
      <div className="w-full mx-auto flex h-16 sm:h-20 items-center justify-between px-4 sm:px-8 xl:px-16 2xl:px-24 max-w-[1840px] 2xl:max-w-[1920px]">
        {/* Logo */}
        <div className="flex min-w-0 items-center gap-4 xl:gap-8">
          <Link href="/" className="flex min-w-0 items-center gap-2">
            <BrandLogo size="md" brand={settings.brand} />
          </Link>

          {/* Desktop 7 Menus */}
          <nav className="hidden items-center gap-1 text-xs font-semibold uppercase tracking-wider lg:flex xl:gap-2">
            {settings.navigation.map((item) => {
              const current = currentNavigation(item.href);
              return (
                <Link
                  key={`${item.href}-${item.title}`}
                  href={item.href}
                  aria-current={current}
                  className={cn(
                    "rounded-lg px-2 py-1.5 transition-colors",
                    current
                      ? "bg-primary font-bold text-primary-foreground shadow-sm ring-1 ring-primary/30"
                      : "text-muted-foreground hover:text-brand-primary-text"
                  )}
                >
                  {item.icon && <HefIcon name={item.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{item.title}</TranslatedText>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* VI / EN and registration */}
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          {/* VI / EN Toggle */}
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={languageActionLabel}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold text-brand-primary-text hover:bg-brand-accent-light border border-brand-header-divider bg-brand-soft transition-colors cursor-pointer shadow-2xs"
          >
            {isTranslating ? (
              <Loader2 className="w-3.5 h-3.5 text-hef-gold animate-spin" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-hef-gold" />
            )}
            <span>{langLabel}</span>
          </button>

          {/* CTA Đăng ký tham dự */}
          {settings.headerCta && (
            <Link
              href={settings.headerCta.href}
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground font-medium shadow-xs text-xs px-4"
              )}
            >
              {settings.headerCta.icon && <HefIcon name={settings.headerCta.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{settings.headerCta.title}</TranslatedText>
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenu(mobileMenuOpen ? "closed" : "open")}
            aria-label={t(mobileMenuOpen ? "Đóng menu" : "Mở menu")}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenu !== "unopened" ? "public-mobile-menu" : undefined}
            className="p-2 text-foreground hover:text-brand-primary-text"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenu !== "unopened" && (
        <div
          id="public-mobile-menu"
          hidden={!mobileMenuOpen}
          className="absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4rem-1px)] space-y-4 overflow-y-auto overscroll-contain border-b border-brand-header-divider bg-card px-6 py-5 shadow-md sm:max-h-[calc(100dvh-5rem-1px)] lg:hidden motion-safe:animate-in motion-safe:slide-in-from-top-2 motion-safe:duration-200"
        >
          <nav className="flex flex-col space-y-3 text-sm font-semibold">
            {settings.navigation.map((item) => {
              const current = currentNavigation(item.href);
              return (
                <Link
                  key={`${item.href}-${item.title}`}
                  href={item.href}
                  onNavigate={() => setMobileMenu("closed")}
                  aria-current={current}
                  className={`py-2 px-3 rounded-lg transition-colors flex items-center justify-between ${
                    current
                      ? "bg-hef-jade text-primary-foreground font-bold"
                      : "text-foreground hover:bg-brand-accent-light/60 hover:text-brand-primary-text"
                  }`}
                >
                  <span>
                    {item.icon && <HefIcon name={item.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{item.title}</TranslatedText>
                  </span>
                  {current && <ArrowRight className="w-4 h-4 text-primary-foreground" aria-hidden />}
                </Link>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-brand-header-divider flex items-center justify-between">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={languageActionLabel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-primary-text border border-brand-header-divider bg-brand-soft cursor-pointer"
            >
              {isTranslating ? (
                <Loader2 className="w-4 h-4 text-hef-gold animate-spin" />
              ) : (
                <Globe className="w-4 h-4 text-hef-gold" />
              )}
              <span>{locale === "vi" ? "Ngôn ngữ: Tiếng Việt" : "Language: English"}</span>
            </button>
            {settings.headerCta && (
              <Link
                href={settings.headerCta.href}
                onNavigate={() => setMobileMenu("closed")}
                className={cn(buttonVariants({ size: "sm" }), "bg-hef-jade text-primary-foreground text-xs")}
              >
                {settings.headerCta.icon && <HefIcon name={settings.headerCta.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{settings.headerCta.title}</TranslatedText>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
