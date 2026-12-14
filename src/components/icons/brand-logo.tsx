/**
 * Logo nhận diện Diễn đàn Kinh tế Kỷ lục
 */

import Image from "next/image";
import Link from "@/components/ui/app-link";
import { siteConfig } from "@/config/site";
import { TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

export interface BrandLogoProps {
  className?: string;
  showSubtitle?: boolean;
  showText?: boolean;
  href?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "light" | "sidebar" | "icon-only";
  brand?: SiteSettings["brand"];
}

export function BrandLogo({
  className,
  showSubtitle = true,
  showText = true,
  href,
  size = "md",
  variant = "default",
  brand,
}: BrandLogoProps) {
  const sizeClasses = {
    sm: "h-8",
    md: "h-10",
    lg: "h-14",
  };

  const textClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
  };

  const isDarkBg = variant === "light" || variant === "sidebar";
  const isIconOnly = variant === "icon-only" || !showText;

  const wordmarkHeights = { sm: "h-10", md: "h-12 sm:h-14", lg: "h-16" };
  const content = brand?.logoMode === "wordmark" && brand.logoUrl && !isIconOnly ? (
    <Image
      src={brand.logoUrl}
      alt={brand.subtitle}
      width={320}
      height={80}
      unoptimized
      className={cn("block w-auto max-w-[min(100%,12rem)] object-contain sm:max-w-[min(100%,15rem)] xl:max-w-[min(100%,18rem)]", wordmarkHeights[size], className)}
    />
  ) : (
    <div className={cn("inline-flex items-center gap-3 select-none group", className)}>
      {/* Biểu trưng hình họa di sản: Cổng Khuê Văn Các / Mái đình cổ */}
      <div
        className={cn(
          sizeClasses[size],
          "aspect-square rounded-lg flex items-center justify-center p-2 shadow-xs transition-transform group-hover:scale-105",
          brand?.logoUrl
            ? "border border-border bg-card"
            : variant === "sidebar"
            ? "bg-brand-deep border border-brand-accent-light/50 text-brand-accent-light"
            : "bg-hef-jade text-brand-accent-light border border-brand-accent-light/30"
        )}
      >
        {brand?.logoUrl ? (
          <Image
            src={brand.logoUrl}
            alt=""
            width={56}
            height={56}
            unoptimized
            className="h-full w-full object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full stroke-current"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Mái cong di sản */}
            <path d="M4 14C12 11 28 11 36 14" />
            <path d="M8 12L20 4L32 12" fill="currentColor" fillOpacity="0.2" />
            {/* Cột trụ vững chãi */}
            <path d="M12 14V34" stroke={variant === "sidebar" ? "var(--brand-on-jade-dark)" : "var(--primary-foreground)"} strokeWidth="2" />
            <path d="M28 14V34" stroke={variant === "sidebar" ? "var(--brand-on-jade-dark)" : "var(--primary-foreground)"} strokeWidth="2" />
            {/* Nền bệ đá */}
            <path d="M6 34H34" strokeWidth="3" />
            {/* Mặt trời / Tâm điểm tri thức */}
            <circle cx="20" cy="22" r="3.5" fill="currentColor" />
          </svg>
        )}
      </div>

      {!isIconOnly && (
        <div className="flex flex-col">
          <span
            className={cn(
              textClasses[size],
              "font-serif font-extrabold tracking-tight leading-tight",
              isDarkBg ? "text-white" : "text-brand-primary-text dark:text-hef-gold"
            )}
          >
            {brand?.title ?? siteConfig.name.toUpperCase()}
          </span>
          {showSubtitle && (
            <span
              className={cn(
                "text-[10px] tracking-wider uppercase font-semibold",
                variant === "sidebar"
                  ? "text-brand-accent-light font-bold tracking-widest text-[9px]"
                  : isDarkBg
                    ? "text-brand-accent-soft"
                    : "text-brand-subtle-text dark:text-brand-accent-soft"
              )}
            >
              {variant === "sidebar" ? (
                "KHU VỰC QUẢN TRỊ"
              ) : (
                <TranslatedText>{brand?.subtitle ?? siteConfig.vietnameseName}</TranslatedText>
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
