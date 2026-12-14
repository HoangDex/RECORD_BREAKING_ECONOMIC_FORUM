/**
 * COMPONENT: TIN TỨC & GÓC CHUYÊN GIA (BÀI NỔI BẬT + DANH SÁCH BÀI MỚI)
 * Wireframe Desktop: Lưới bài 3 cột / Card nổi bật + danh sách
 * Wireframe Mobile: Card nổi bật trên, danh sách bên dưới
 */

"use client";

import React from "react";
import Image from "next/image";
import Link from "@/components/ui/app-link";
import { Newspaper, ArrowRight, Calendar, User, Clock } from "lucide-react";
import { HefIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FadeIn, InteractiveCard } from "@/components/animations";
import type { NewsArticle } from "../types/home.types";
import { UiText, TranslatedText, ContributorName } from "@/features/i18n/client";

interface NewsFeedSectionProps {
  featuredNews: NewsArticle[];
  latestNews: NewsArticle[];
  actionIcon?: string;
}

export function NewsFeedSection({ featuredNews, latestNews, actionIcon }: NewsFeedSectionProps) {
  const mainFeatured = featuredNews[0];

  return (
    <section className="py-14 sm:py-20 bg-linear-to-b from-brand-soft to-card border-b border-border">
      <div className="w-full max-w-[1840px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        <FadeIn
          direction="up"
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent-light text-brand-on-accent-light text-xs font-bold uppercase tracking-wider mb-2">
              <Newspaper className="w-3.5 h-3.5" />
              <span>
                <UiText>Góc Nhìn Học Thuật & Hoạt Động</UiText>
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory leading-tight">
              <UiText>Tin Tức & Phân Tích Chuyên Sâu</UiText>
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
              <TranslatedText>
                Cập nhật thông tin chính sách, kết quả nghiên cứu và góc nhìn đa chiều từ các chuyên
                gia hàng đầu.
              </TranslatedText>
            </p>
          </div>

          <Link href="/tin-tuc">
            <Button
              variant="outline"
              size="sm"
              className="border-hef-jade text-brand-primary-text dark:text-hef-gold hover:bg-hef-jade/10 cursor-pointer"
            >
              <span>
                <UiText>Xem tất cả tin tức & bài viết</UiText>
              </span>
              <HefIcon name={actionIcon} fallback="ArrowRight" size="sm" className="ml-1.5" aria-hidden />
            </Button>
          </Link>
        </FadeIn>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* BÀI NỔI BẬT LỚN (7 CỘT) */}
          {mainFeatured && (
            <FadeIn direction="right" className="min-w-0 lg:col-span-7">
              <InteractiveCard className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-hef-gold/40 bg-card shadow-md transition-all hover:shadow-xl">
                <div>
                  <div className="relative w-full aspect-[16/10] bg-muted overflow-hidden">
                    <Image
                      src={mainFeatured.thumbnailUrl}
                      alt={mainFeatured.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 650px"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-hef-jade text-primary-foreground text-xs font-bold px-3 py-1 border border-hef-gold/50">
                        <TranslatedText>{mainFeatured.category}</TranslatedText>
                      </Badge>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-3">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-hef-gold" />{" "}
                        {mainFeatured.publishedAt}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />{" "}
                        <ContributorName>{mainFeatured.author}</ContributorName>
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-serif font-bold text-foreground group-hover:text-brand-primary-text dark:group-hover:text-hef-gold transition-colors leading-snug">
                      <TranslatedText>{mainFeatured.title}</TranslatedText>
                    </h3>

                    <p className="text-sm text-foreground/80 leading-relaxed text-justify line-clamp-3">
                      <TranslatedText>{mainFeatured.summary}</TranslatedText>
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-0">
                  <Link
                    href={`/news/${mainFeatured.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary-text dark:text-hef-gold group-hover:underline cursor-pointer"
                  >
                    <span>
                      <UiText>Đọc toàn văn nghiên cứu</UiText>
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </InteractiveCard>
            </FadeIn>
          )}

          <div className="flex min-w-0 flex-col gap-3 sm:gap-3.5 lg:col-span-5">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <UiText>Bài Viết Mới Nhất</UiText>
              </span>
              <span className="text-[11px] text-hef-gold flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <UiText> Cập nhật liên tục</UiText>
              </span>
            </div>

            <ul className="grid flex-1 gap-3 sm:gap-3.5 lg:auto-rows-fr">
              {latestNews.map((article) => (
                <li key={article.slug}>
                  <Link href={`/news/${article.slug}`} className="block h-full">
                    <InteractiveCard className="group flex h-full items-center rounded-xl border border-border bg-card p-3 transition-all hover:border-hef-gold hover:shadow-md">
                      <div className="flex w-full items-start gap-4">
                        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-28">
                          <Image
                            src={article.thumbnailUrl}
                            alt={article.title}
                            fill
                            sizes="110px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>

                        <div className="space-y-1 overflow-hidden">
                          <Badge
                            variant="secondary"
                            className="text-[10px] font-semibold text-brand-primary-text dark:text-hef-gold px-2 py-0"
                          >
                            <TranslatedText>{article.category}</TranslatedText>
                          </Badge>
                          <h4 className="text-xs sm:text-sm font-serif font-bold text-foreground group-hover:text-brand-primary-text dark:group-hover:text-hef-gold transition-colors line-clamp-2 leading-snug">
                            <TranslatedText>{article.title}</TranslatedText>
                          </h4>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            <TranslatedText>{article.summary}</TranslatedText>
                          </p>
                          <span className="text-[10px] text-muted-foreground block pt-1">
                            {article.publishedAt}
                          </span>
                        </div>
                      </div>
                    </InteractiveCard>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
