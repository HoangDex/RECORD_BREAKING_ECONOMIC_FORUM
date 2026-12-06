"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { HefIcon } from "@/components/icons";
import { AnimatedCounter } from "@/components/animations";
import { PageHero } from "@/components/common/page-hero";
import { replaceLegacySiteName, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { HomeHero as HomeHeroType } from "../types/home.types";
import { TranslatedText, useLanguage, useTranslation } from "@/features/i18n/client";

interface HomeHeroProps {
  hero: HomeHeroType;
}

export function HomeHero({ hero }: HomeHeroProps) {
  const language = useLanguage();
  const title = useTranslation(replaceLegacySiteName(hero.vietnameseTitle || siteConfig.vietnameseName.toUpperCase()));
  const subtitle = useTranslation(replaceLegacySiteName(hero.title || siteConfig.name.toUpperCase()));
  const showSubtitle = language?.locale !== "en" || title.toLowerCase() !== subtitle.toLowerCase();
  const metrics = hero.metrics ?? [
        { value: 500, suffix: "+", label: "Đại biểu dự kiến" },
        { value: 4, prefix: "0", label: "Phiên chuyên đề" },
        { value: 30, suffix: "+", label: "Mô hình di sản" },
      ];
  const HERITAGE_DEFAULT_VIDEO =
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/b/be/Ha_Long_Bay%2C_Vietnam_-_Dec_2024.webm/Ha_Long_Bay%2C_Vietnam_-_Dec_2024.webm.1080p.vp9.webm";

  const legacyVideo = hero.videoUrl === "/videos/heritage-bg.mp4" || hero.videoUrl === "/videos/test.mp4";
  const primaryVideo = legacyVideo ? HERITAGE_DEFAULT_VIDEO : hero.videoUrl ?? HERITAGE_DEFAULT_VIDEO;

  return (
    <PageHero
      image={hero.imageUrl}
      video={primaryVideo}
      light
      className="-mt-16 min-h-svh bg-background py-20 text-foreground sm:-mt-20 sm:min-h-svh sm:py-24"
      contentClassName="max-w-5xl"
    >
      <div className="space-y-5 rounded-3xl border border-hef-jade/20 bg-card/80 p-6 shadow-[0_20px_50px_color-mix(in_srgb,var(--hef-jade)_14%,transparent)] backdrop-blur-xl sm:space-y-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-hef-jade/20 bg-card/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-primary-text shadow-2xs">
            <HefIcon name={hero.badgeIcon} fallback="Sparkles" size="xs" className="shrink-0 text-hef-gold" aria-hidden />
            <span>
              <TranslatedText>
                {hero.badgeText || "NỀN TẢNG ĐỐI THOẠI & KẾT NỐI QUỐC GIA"}
              </TranslatedText>
            </span>
          </div>
          {showSubtitle && (
            <span className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-hef-gold">
              {subtitle}
            </span>
          )}
        </div>

        <h1 className="text-balance font-serif text-3xl leading-[1.18] font-bold tracking-[0.02em] text-brand-primary-text sm:text-5xl 2xl:text-[66px]">
          {title}
        </h1>

        <div className="mx-auto max-w-3xl rounded-2xl border border-brand-divider bg-brand-soft/75 px-4 py-3.5 sm:px-5">
          <p className="font-serif text-base leading-snug font-bold text-brand-primary-text sm:text-lg lg:text-xl">
            &ldquo;<TranslatedText>{hero.slogan}</TranslatedText>&rdquo;
          </p>
        </div>

        <p className="mx-auto max-w-3xl text-pretty font-sans text-sm leading-relaxed text-foreground sm:text-base lg:text-lg">
          <TranslatedText>{hero.description}</TranslatedText>
        </p>

        {(hero.primaryCta || hero.secondaryCta) && <div className="flex flex-col flex-wrap items-center justify-center gap-4 pt-2 sm:flex-row">
          {hero.primaryCta && <Link
            href={hero.primaryCta?.href || "/dien-dan"}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 w-full gap-2 border-hef-jade bg-hef-jade px-7 text-sm font-bold text-primary-foreground shadow-md hover:bg-hef-jade-dark hover:shadow-lg sm:w-auto sm:px-8 sm:text-base"
            )}
          >
            <HefIcon name={hero.primaryCta?.icon} fallback="Compass" size="sm" className="text-primary-foreground" />
            <TranslatedText>{hero.primaryCta?.label || "Khám phá diễn đàn"}</TranslatedText>
          </Link>}
          {hero.secondaryCta && <Link
            href={hero.secondaryCta?.href || "/lien-he?loai=tham-du#contact-form"}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 w-full gap-2 border-2 border-hef-jade/70 bg-card/90 px-7 text-sm font-bold text-brand-primary-text shadow-xs hover:bg-hef-ivory hover:text-hef-jade-dark sm:w-auto sm:px-8 sm:text-base"
            )}
          >
            <HefIcon name={hero.secondaryCta?.icon} fallback="Calendar" size="sm" className="text-hef-gold" aria-hidden />
            <TranslatedText>{hero.secondaryCta?.label || "Đăng ký tham dự"}</TranslatedText>
            <ArrowRight className="h-4 w-4" />
          </Link>}
        </div>}

        {metrics.length > 0 && <div className="grid grid-cols-3 gap-4 border-t border-hef-jade/15 pt-5 sm:gap-8">
          {metrics.map((metric, index) => (
            <div
              key={index}
              className={
                index < metrics.length - 1 ? "border-r border-hef-jade/10 pr-2 sm:pr-4" : ""
              }
            >
              <span className="block font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl lg:text-4xl">
                <AnimatedCounter to={metric.value} prefix={metric.prefix} suffix={metric.suffix} />
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold text-muted-foreground sm:text-xs">
                <TranslatedText>{metric.label}</TranslatedText>
              </span>
            </div>
          ))}
        </div>}
      </div>
    </PageHero>
  );
}
