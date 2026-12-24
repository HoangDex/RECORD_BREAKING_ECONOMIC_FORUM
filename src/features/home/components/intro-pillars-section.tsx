/**
 * COMPONENT: GIỚI THIỆU NHANH, VIDEO VÀ 05 TRỤ CỘT
 * 5 Trụ cột: Nghiên cứu; Đối thoại; Kết nối; Ghi nhận; Phát triển
 */

"use client";

import Image from "next/image";
import Link from "@/components/ui/app-link";
import { Compass, CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { HefIcon } from "@/components/icons";
import { FadeIn, StaggerContainer, StaggerItem, InteractiveCard } from "@/components/animations";
import { brandLogoUrlSchema, publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { cn } from "@/lib/utils";
import { defaultIntroMedia } from "../data/intro-media";
import type { QuickIntro, Pillar } from "../types/home.types";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { IntroVideo } from "./intro-video";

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
  const image = brandLogoUrlSchema.safeParse(intro.imageUrl ?? defaultIntroMedia.imageUrl).data;
  const videoUrl = intro.introMediaType === "image"
    ? undefined
    : brandLogoUrlSchema.safeParse(intro.videoUrl ?? defaultIntroMedia.videoUrl).data;
  const hasMedia = Boolean(videoUrl || image);
  const introActions = intro.actions.flatMap(({ label, href, icon }) => {
    const link = publicLinkSchema.safeParse(href);
    return label.trim() && link.success ? [{ label, href: link.data, icon }] : [];
  });

  return (
    <section className="py-14 sm:py-20 bg-linear-to-b from-card to-brand-soft border-b border-border">
      <div className="w-full max-w-[1840px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* CỘT TRÁI (40% DESKTOP): GIỚI THIỆU NHANH & ĐỊNH HƯỚNG */}
          <FadeIn direction="right" className={cn("space-y-5", hasMedia ? "lg:col-span-5" : "lg:col-span-full")}>
            {intro.badge.trim() && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent-light text-brand-on-accent-light text-xs font-bold uppercase tracking-wider">
                <Compass className="size-3.5 shrink-0" aria-hidden />
                <span><TranslatedText>{intro.badge}</TranslatedText></span>
              </div>
            )}

            {intro.title.trim() && (
              <h2 className="text-2xl sm:text-4xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory leading-tight">
                <TranslatedText>{intro.title}</TranslatedText>
              </h2>
            )}

            {intro.content.trim() && (
              <p className="text-sm sm:text-base text-foreground/85 leading-relaxed text-justify">
                <TranslatedText>{intro.content}</TranslatedText>
              </p>
            )}

            {intro.subContent.trim() && (
              <div className="p-4 rounded-xl bg-muted/50 border-l-4 border-hef-gold border border-border/60">
                <p className="text-xs sm:text-sm italic text-foreground/90 font-medium">
                  &ldquo;<TranslatedText>{intro.subContent}</TranslatedText>&rdquo;
                </p>
              </div>
            )}

            {introActions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {introActions.map(({ label, href, icon }, index) => (
                  <Link
                    key={index}
                    href={href}
                    className={cn(buttonVariants({ variant: "outline" }), "h-auto min-h-9 whitespace-normal border-hef-jade text-brand-primary-text dark:text-hef-gold hover:bg-hef-jade/10")}
                  >
                    <TranslatedText>{label}</TranslatedText>
                    <HefIcon name={icon} fallback="ArrowRight" size="sm" aria-hidden />
                  </Link>
                ))}
              </div>
            )}
          </FadeIn>

          {hasMedia && (
            <div className="relative aspect-video min-w-0 overflow-hidden rounded-2xl border border-border bg-foreground shadow-sm lg:col-span-7">
              {videoUrl ? (
                <IntroVideo key={videoUrl} src={videoUrl} poster={image || undefined} />
              ) : image && (
                <Image src={image} alt="" fill sizes="(min-width: 1024px) 55vw, 100vw" unoptimized={!image.startsWith("/")} className="object-cover" />
              )}
            </div>
          )}

          <div className="min-w-0 space-y-4 lg:col-span-full">
            {(intro.pillarsBadge.trim() || intro.pillarsSubtitle.trim()) && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-2 border-b border-border">
                {intro.pillarsBadge.trim() && (
                  <span className="text-xs font-bold uppercase tracking-widest text-hef-gold">
                    <TranslatedText>{intro.pillarsBadge}</TranslatedText>
                  </span>
                )}
                {intro.pillarsSubtitle.trim() && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    <TranslatedText>{intro.pillarsSubtitle}</TranslatedText>
                  </span>
                )}
              </div>
            )}

            <div className="snap-x snap-proximity overflow-x-auto pt-1 pb-3 lg:overflow-visible">
              <StaggerContainer className="grid grid-flow-col auto-cols-[minmax(15rem,80%)] gap-4 sm:auto-cols-[minmax(15rem,36%)] lg:auto-cols-fr">
                {pillars.map((pillar) => {
                  const image = pillar.imageUrl ?? PILLAR_IMAGES[Number(pillar.orderNumber)];
                  const note = (pillar.note ?? "Chuẩn mực thực thi HEF").trim();
                  const href = publicLinkSchema.safeParse(pillar.href).data;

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
                              {pillar.badge?.trim() !== "" && (
                                <span className="text-xs font-mono font-bold text-hef-gold">
                                  {pillar.badge === undefined ? (
                                    <><UiText>TRỤ CỘT </UiText>{pillar.orderNumber}</>
                                  ) : <TranslatedText>{pillar.badge}</TranslatedText>}
                                </span>
                              )}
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

                          {(note || (href && pillar.actionLabel?.trim())) && (
                            <div className="mt-4 space-y-2 border-t border-border/50 pt-2">
                              {note && (
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-primary-text dark:text-hef-gold motion-safe:transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                                  <TranslatedText>{note}</TranslatedText>
                                </p>
                              )}
                              {href && pillar.actionLabel?.trim() && (
                                <Link href={href} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary-text hover:underline">
                                  <TranslatedText>{pillar.actionLabel}</TranslatedText>
                                  <HefIcon fallback="ArrowRight" size="sm" aria-hidden />
                                </Link>
                              )}
                            </div>
                          )}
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
