/**
 * COMPONENT: GIỚI THIỆU NHANH, VIDEO VÀ 05 TRỤ CỘT
 * 5 Trụ cột: Nghiên cứu; Đối thoại; Kết nối; Ghi nhận; Phát triển
 */

"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "@/components/ui/app-link";
import { Compass, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HefIcon } from "@/components/icons";
import { FadeIn, StaggerContainer, StaggerItem, InteractiveCard } from "@/components/animations";
import { brandLogoUrlSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { cn } from "@/lib/utils";
import { defaultIntroMedia } from "../data/intro-media";
import type { QuickIntro, Pillar } from "../types/home.types";
import { UiText, TranslatedText, useLanguage } from "@/features/i18n/client";

interface IntroPillarsSectionProps {
  intro: QuickIntro;
  pillars: Pillar[];
}

const PILLAR_IMAGES: Partial<Record<number, string>> = {
  1: "/images/pillars/research.webp",
  2: "/images/pillars/dialogue.webp",
  3: "/images/pillars/connection.webp",
  4: "/images/pillars/recognition.webp",
  5: "/images/pillars/development.webp",
};

export function IntroPillarsSection({ intro, pillars }: IntroPillarsSectionProps) {
  const language = useLanguage();
  const videoLabel = "Video giới thiệu";
  const videoRef = useRef<HTMLVideoElement>(null);
  const image = brandLogoUrlSchema.safeParse(intro.imageUrl ?? defaultIntroMedia.imageUrl).data;
  const videoUrl = intro.introMediaType === "image"
    ? undefined
    : brandLogoUrlSchema.safeParse(intro.videoUrl ?? defaultIntroMedia.videoUrl).data;
  const hasMedia = Boolean(videoUrl || image);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      (entries) => {
        if (reducedMotion.matches || !entries.some((entry) => entry.intersectionRatio >= 0.4)) {
          return;
        }
        observer.disconnect();
        void video.play().catch(() => {});
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [videoUrl]);

  return (
    <section className="py-14 sm:py-20 bg-linear-to-b from-card to-brand-soft border-b border-border">
      <div className="w-full max-w-[1840px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* CỘT TRÁI (40% DESKTOP): GIỚI THIỆU NHANH & ĐỊNH HƯỚNG */}
          <FadeIn direction="right" className={cn("space-y-5", hasMedia ? "lg:col-span-5" : "lg:col-span-full")}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent-light text-brand-on-accent-light text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              <span>
                <UiText>Định Vị Diễn Đàn</UiText>
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory leading-tight">
              <UiText>Không Gian Đối Thoại & Chuyển Hóa Nguồn Lực Di Sản</UiText>
            </h2>

            <p className="text-sm sm:text-base text-foreground/85 leading-relaxed text-justify">
              <TranslatedText>{intro.content}</TranslatedText>
            </p>

            <div className="p-4 rounded-xl bg-muted/50 border-l-4 border-hef-gold border border-border/60">
              <p className="text-xs sm:text-sm italic text-foreground/90 font-medium">
                &ldquo;<TranslatedText>{intro.subContent}</TranslatedText>&rdquo;
              </p>
            </div>

            <div className="pt-2">
              <Link href="/gioi-thieu">
                <Button
                  variant="outline"
                  className="border-hef-jade text-brand-primary-text dark:text-hef-gold hover:bg-hef-jade/10 gap-2 cursor-pointer"
                >
                  <span>
                    <UiText>Tìm hiểu tôn chỉ & cơ cấu tổ chức</UiText>
                  </span>
                  <HefIcon name={intro.actionIcon} fallback="ArrowRight" size="sm" aria-hidden />
                </Button>
              </Link>
            </div>
          </FadeIn>

          {hasMedia && (
            <div className="relative aspect-video min-w-0 overflow-hidden rounded-2xl border border-border bg-foreground shadow-sm lg:col-span-7">
              {videoUrl ? (
                <video
                  key={videoUrl}
                  ref={videoRef}
                  src={videoUrl}
                  poster={image || undefined}
                  aria-label={language?.t(videoLabel) ?? videoLabel}
                  className="block size-full object-contain"
                  muted
                  playsInline
                  preload="metadata"
                />
              ) : image && (
                <Image src={image} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" unoptimized={!image.startsWith("/")} className="object-cover" />
              )}
            </div>
          )}

          <div className="min-w-0 space-y-4 lg:col-span-full">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-widest text-hef-gold">
                <UiText>Nền Tảng Hành Động</UiText>
              </span>
              <span className="text-xs text-muted-foreground">
                <UiText>05 Trụ Cột Chiến Lược</UiText>
              </span>
            </div>

            <div className="snap-x snap-proximity overflow-x-auto pt-1 pb-3 lg:overflow-visible">
              <StaggerContainer className="grid grid-flow-col auto-cols-[minmax(15rem,80%)] gap-4 sm:auto-cols-[minmax(15rem,36%)] lg:auto-cols-fr">
                {pillars.map((pillar) => {
                  const image = pillar.imageUrl ?? PILLAR_IMAGES[Number(pillar.orderNumber)];

                  return (
                    <StaggerItem key={pillar.id} className="min-w-0 snap-start">
                      <InteractiveCard className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-hef-gold hover:shadow-md">
                        {image && (
                          <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-border bg-muted">
                            <Image
                              src={image}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 20vw, (min-width: 640px) 36vw, 80vw"
                              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col justify-between p-5 lg:p-4 xl:p-5">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div className="w-10 h-10 rounded-lg bg-brand-accent-light text-brand-on-accent-light flex items-center justify-center group-hover:bg-hef-jade group-hover:text-primary-foreground transition-colors">
                                <HefIcon
                                  name={pillar.iconName}
                                  size="sm"
                                  variant="current"
                                />
                              </div>
                              <span className="text-xs font-mono font-bold text-hef-gold">
                                <UiText>TRỤ CỘT </UiText>
                                <TranslatedText>{pillar.orderNumber}</TranslatedText>
                              </span>
                            </div>

                            <h3 className="text-base sm:text-lg font-serif font-bold text-foreground group-hover:text-brand-primary-text dark:group-hover:text-hef-gold transition-colors">
                              <TranslatedText>{pillar.title}</TranslatedText>
                            </h3>
                            <p className="text-xs text-hef-gold font-semibold mb-2">
                              <TranslatedText>{pillar.subtitle}</TranslatedText>
                            </p>

                            <p className="text-xs text-muted-foreground leading-relaxed">
                              <TranslatedText>{pillar.description}</TranslatedText>
                            </p>
                          </div>

                          <div className="mt-4 pt-2 border-t border-border/50 flex items-center gap-1.5 text-[11px] text-brand-primary-text dark:text-hef-gold font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <UiText> Chuẩn mực thực thi HEF</UiText>
                          </div>
                        </div>
                      </InteractiveCard>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
