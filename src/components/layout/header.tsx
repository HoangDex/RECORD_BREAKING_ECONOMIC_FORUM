"use client";

import { useState, useEffect } from "react";
import Link from "@/components/ui/app-link";
import { HefIcon } from "@/components/icons";
import { usePathname } from "next/navigation";
import { Menu, X, Search, Globe, ArrowRight, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { BrandLogo } from "@/components/icons";
import { cn } from "@/lib/utils";
import { TranslatedText, useLanguage, useTranslationPending } from "@/features/i18n/client";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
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
          <nav className="hidden lg:flex items-center gap-3 text-xs font-semibold uppercase tracking-wider xl:gap-5">
            {settings.navigation.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={`${item.href}-${item.title}`}
                  href={item.href}
                  className={`transition-colors py-1 ${
                    isActive
                      ? "text-brand-primary-text border-b-2 border-hef-jade font-bold"
                      : "text-muted-foreground hover:text-brand-primary-text"
                  }`}
                >
                  {item.icon && <HefIcon name={item.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{item.title}</TranslatedText>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right tools (Search, VI/EN, Đăng ký tham dự) */}
        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          {/* Search Trigger */}
          <Link
            href="/news"
            aria-label={t("Tìm kiếm bài viết")}
            className="p-2 text-muted-foreground hover:text-brand-primary-text hover:bg-brand-accent-light/60 rounded-full transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>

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
          <Link
            href="/news"
            aria-label={t("Tìm kiếm bài viết")}
            className="p-2 text-muted-foreground hover:text-brand-primary-text"
          >
            <Search className="w-5 h-5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenu(mobileMenuOpen ? "closed" : "open")}
            aria-label={t(mobileMenuOpen ? "Đóng menu" : "Mở menu")}
            aria-expanded={mobileMenuOpen}
            className="p-2 text-foreground hover:text-brand-primary-text"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenu !== "unopened" && (
        <div hidden={!mobileMenuOpen} className="lg:hidden border-b border-brand-header-divider bg-card px-6 py-5 space-y-4 shadow-md animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-3 text-sm font-semibold">
            {settings.navigation.map((item) => {
              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={`${item.href}-${item.title}`}
                  href={item.href}
                  onNavigate={() => setMobileMenu("closed")}
                  className={`py-2 px-3 rounded-lg transition-colors flex items-center justify-between ${
                    isActive
                      ? "bg-hef-jade text-primary-foreground font-bold"
                      : "text-foreground hover:bg-brand-accent-light/60 hover:text-brand-primary-text"
                  }`}
                >
                  <span>
                    {item.icon && <HefIcon name={item.icon} size="xs" className="mr-1 inline-block align-text-bottom" aria-hidden />}
                  <TranslatedText>{item.title}</TranslatedText>
                  </span>
                  {isActive && <ArrowRight className="w-4 h-4 text-primary-foreground" />}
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
