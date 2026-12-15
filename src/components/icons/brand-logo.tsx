"use client";

import Image from "next/image";
import Link from "@/components/ui/app-link";
import { siteConfig } from "@/config/site";
import { TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import { useSiteBrand } from "@/features/site-settings/components/site-brand-provider";
import { defaultLogoScale } from "@/features/site-settings/data/site-appearance";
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
  brand: brandOverride,
}: BrandLogoProps) {
  const siteBrand = useSiteBrand();
  const brand = brandOverride ?? siteBrand;

  const sizeClasses = {
    sm: "size-9",
    md: "size-11",
    lg: "size-14",
  };

  const textClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-xl",
  };

  const isDarkBg = variant === "light" || variant === "sidebar";
  const isIconOnly = variant === "icon-only" || !showText;
  const logoScale = ((isIconOnly ? brand?.compactLogoScale : null) ?? brand?.logoScale ?? defaultLogoScale) / 100;
  const customLogo = isIconOnly ? brand?.iconUrl || brand?.logoUrl : brand?.logoUrl;
  const isWordmark = (brand?.logoMode ?? "wordmark") === "wordmark" && (!isIconOnly || (!!customLogo && !brand?.iconUrl));
  const logoUrl = customLogo || (isWordmark ? siteConfig.logoWordmark : siteConfig.logoMark);
  const logoName = brand?.subtitle ?? siteConfig.vietnameseName;

  const wordmarkSizes = {
    sm: "h-11 w-40",
    md: "h-14 w-60 sm:h-16 sm:w-68 xl:w-76",
    lg: "h-20 w-80",
  };
  const content = isWordmark ? (
    <span className={cn("inline-flex min-w-0 max-w-full items-center justify-center overflow-hidden align-middle", wordmarkSizes[size], className)}>
      <Image
        src={logoUrl}
        alt={logoName}
        width={1044}
        height={271}
        unoptimized
        style={{ scale: logoScale }}
        className="block size-full object-contain"
      />
    </span>
  ) : (
    <div className={cn("inline-flex items-center gap-3 select-none group", className)}>
      <span className={cn(sizeClasses[size], "flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1.5 shadow-xs")}>
        <Image
          src={logoUrl}
          alt={isIconOnly ? logoName : ""}
          width={56}
          height={56}
          unoptimized
          style={{ scale: logoScale }}
          className="size-full object-contain"
        />
      </span>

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
