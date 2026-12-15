/**
 * COMPONENT: TRANG ĐỌC TIN TỨC CHUYÊN SÂU (2-COLUMN EDITORIAL READER)
 * Bố cục:
 * - Cột bên trái (8 - 8.5 cols): Khung bài báo chính với độ rộng (width) mở rộng tối đa, typography di sản sắc nét.
 * - Cột bên phải (3.5 - 4 cols): Danh sách "Tin Tức & Nghiên Cứu Khác" (bấm vào là chuyển sang bài tương ứng).
 */

"use client";

import React, { useState } from "react";
import Link from "@/components/ui/app-link";
import Image from "next/image";
import { NewsArticleContent, NewsArticleHero, newsArticleCardClass, type NewsArticlePresentation } from "./news-article-content";
import { NewsSidebarAds } from "./news-sidebar-ads";
import {
  Calendar,
  ArrowLeft,
  ArrowRight,
  Share2,
  Tag,
  Check,
  ChevronRight,
  Printer,
  Layers,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatVietnameseDate } from "@/lib/format-date";
import type { ArticleAdvertisement } from "../data/news-advertisements";
import type { NewsItem } from "../types/news.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface NewsDetailViewProps {
  article: NewsArticlePresentation & Pick<NewsItem, "slug" | "tags">;
  promotions: ArticleAdvertisement[];
  preview?: boolean;
  relatedArticles: NewsItem[];
  allArticles?: NewsItem[];
  prevArticle?: NewsItem | null;
  nextArticle?: NewsItem | null;
}

export function NewsDetailView({
  article,
  promotions,
  preview = false,
  relatedArticles,
  allArticles = [],
  prevArticle,
  nextArticle,
}: NewsDetailViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const seenSlugs = new Set([article.slug.trim().toLowerCase()]);
  const sidebarArticles = [...relatedArticles, ...allArticles]
    .filter(({ slug }) => {
      const key = slug.trim().toLowerCase();
      if (!key || seenSlugs.has(key)) return false;
      seenSlugs.add(key);
      return true;
    })
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background/60">
      <NewsArticleHero article={article} />
      {/* Khung mở rộng Container toàn trang (Ultrawide) */}
      <div className="w-full max-w-[1780px] 2xl:max-w-[1880px] mx-auto px-4 py-8 sm:px-6 sm:py-14 lg:px-8 xl:px-12 space-y-6">
        {/* ======================================================== */}
        {/* THANH ĐIỀU HƯỚNG NHANH TRÊN ĐỈNH (TOP BREADCRUMB)        */}
        {/* ======================================================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border">
          <div className="flex items-center gap-2 text-xs text-brand-support-text">
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 font-bold text-brand-primary-text hover:text-hef-jade-dark hover:underline transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                <UiText>Trung Tâm Tin Tức & Nghiên Cứu</UiText>
              </span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-border" />
            <span className="font-semibold text-brand-accent-ink truncate max-w-[200px] sm:max-w-[320px]">
              <TranslatedText>{article.categoryName}</TranslatedText>
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-border hidden sm:inline" />
            <span className="text-brand-support-text truncate max-w-[240px] hidden sm:inline">
              <TranslatedText>{article.title}</TranslatedText>
            </span>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink} disabled={preview}
              className="h-8 px-3 text-xs font-semibold border-border bg-card hover:bg-background text-brand-primary-text gap-1.5 cursor-pointer shadow-2xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">
                    <UiText>Đã sao chép</UiText>
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-hef-gold" />
                  <span>
                    <UiText>Chia sẻ bài viết</UiText>
                  </span>
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint} disabled={preview}
              className="h-8 px-3 text-xs font-semibold border-border bg-card hover:bg-background text-brand-support-text gap-1.5 cursor-pointer shadow-2xs hidden sm:inline-flex"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In trang</span>
            </Button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* BỐ CỤC 2 CỘT: TRÁI LÀ BÀI BÁO RỘNG | PHẢI LÀ CÁC BÀI KHÁC */}
        {/* ======================================================== */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:gap-10 print:block">
          {/* ====================================================== */}
          {/* CỘT TRÁI (8 - 8.5 COLS): BÀI BÁO VỚI WIDTH MỞ RỘNG     */}
          {/* ====================================================== */}
          <div className="min-w-0">
            <article className={newsArticleCardClass}>
              <NewsArticleContent article={article} />

              {/* Danh sách Tags chủ đề */}
              {article.tags && article.tags.length > 0 && (
                <div className="pt-6 border-t border-border flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-brand-primary-text mr-1">
                    <Tag className="w-4 h-4 text-hef-gold" />
                    <span>
                      <UiText>Chủ đề nghiên cứu:</UiText>
                    </span>
                  </div>
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-3.5 py-1.5 bg-background border border-border hover:border-hef-jade rounded-full text-brand-primary-text font-semibold transition-colors"
                    >
                      #<TranslatedText>{tag}</TranslatedText>
                    </span>
                  ))}
                </div>
              )}

              {/* Điều hướng 2 chiều: Bài trước ↔ Bài tiếp theo */}
              {(prevArticle || nextArticle) && (
                <div className="pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {prevArticle ? (
                    <Link
                      href={`/news/${prevArticle.slug}`}
                      className="group p-4 rounded-2xl bg-background/70 hover:bg-background border border-border hover:border-hef-jade transition-all flex items-center gap-3.5 shadow-2xs"
                    >
                      <div className="w-10 h-10 rounded-xl bg-card border border-border group-hover:border-hef-jade flex items-center justify-center shrink-0 text-brand-primary-text shadow-2xs group-hover:-translate-x-1 transition-transform">
                        <ArrowLeft className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-brand-accent-ink uppercase tracking-wider block">
                          <UiText>← Bài trước đó</UiText>
                        </span>
                        <h4 className="text-xs sm:text-sm font-serif font-bold text-foreground group-hover:text-brand-primary-text transition-colors truncate">
                          <TranslatedText>{prevArticle.title}</TranslatedText>
                        </h4>
                      </div>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextArticle ? (
                    <Link
                      href={`/news/${nextArticle.slug}`}
                      className="group p-4 rounded-2xl bg-background/70 hover:bg-background border border-border hover:border-hef-jade transition-all flex items-center justify-end text-right gap-3.5 shadow-2xs"
                    >
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-brand-accent-ink uppercase tracking-wider block">
                          <UiText>Bài tiếp theo →</UiText>
                        </span>
                        <h4 className="text-xs sm:text-sm font-serif font-bold text-foreground group-hover:text-brand-primary-text transition-colors truncate">
                          <TranslatedText>{nextArticle.title}</TranslatedText>
                        </h4>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-card border border-border group-hover:border-hef-jade flex items-center justify-center shrink-0 text-brand-primary-text shadow-2xs group-hover:translate-x-1 transition-transform">
                        <ArrowRight className="w-5 h-5" />
                      </div>
                    </Link>
                  ) : (
                    <div />
                  )}
                </div>
              )}

              {/* Khối hộp tác giả & bản quyền học thuật */}
              <div className="p-6 rounded-2xl bg-background/80 border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-accent-ink block">
                    <UiText>Cơ quan chủ quản & Bản quyền học thuật</UiText>
                  </span>
                  <h4 className="font-serif font-bold text-base text-brand-primary-text">
                    <TranslatedText>
                      {article.author.organization || "Diễn đàn Kinh tế Di sản (HEF)"}
                    </TranslatedText>
                  </h4>
                  <p className="text-xs text-brand-support-text">
                    <TranslatedText>
                      Mọi trích dẫn khoa học xin vui lòng ghi rõ nguồn và tác giả theo quy chuẩn
                      quốc tế.
                    </TranslatedText>
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={handleCopyLink} disabled={preview}
                  className="bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground text-xs font-bold border border-hef-gold/40 shrink-0 cursor-pointer"
                >
                  <UiText>{copied ? "Đã chép link" : "Trích dẫn bài viết"}</UiText>
                </Button>
              </div>
            </article>
          </div>

          <aside className="flex min-w-0 flex-col gap-5 print:hidden">
            <section
              aria-labelledby="news-sidebar-heading"
              className="shrink-0 space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-3">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-hef-jade/10">
                    <Layers className="size-4 text-hef-gold" aria-hidden="true" />
                  </div>
                  <h3
                    id="news-sidebar-heading"
                    className="font-serif text-base font-bold text-brand-primary-text"
                  >
                    <UiText>Tin Tức & Nghiên Cứu Khác</UiText>
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-hef-jade px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {sidebarArticles.length}
                  <UiText> bài</UiText>
                </span>
              </div>

              <ul className="space-y-2">
                {sidebarArticles.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={"/news/" + item.slug}
                      className="group flex items-start gap-3 rounded-xl border border-border bg-background/60 p-2.5 transition-colors hover:border-hef-jade hover:bg-background focus-visible:ring-2 focus-visible:ring-hef-jade focus-visible:outline-none"
                    >
                      <div className="relative h-15 w-20 shrink-0 overflow-hidden rounded-lg bg-border/40">
                        <Image
                          src={item.coverImage}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="truncate text-[10px] font-semibold text-brand-accent-ink">
                          <TranslatedText>{item.categoryName}</TranslatedText>
                        </p>
                        <h4 className="line-clamp-2 font-serif text-xs leading-snug font-bold text-foreground group-hover:text-brand-primary-text sm:text-sm">
                          <TranslatedText>{item.title}</TranslatedText>
                        </h4>
                        <div className="flex items-center gap-1 text-[10px] text-brand-support-text">
                          <Calendar className="size-3 shrink-0 text-hef-gold" aria-hidden="true" />
                          <span>{formatVietnameseDate(item.publishedAt)}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href="/news"
                className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-hef-jade/15 bg-hef-jade/5 px-3 py-2 text-center text-sm font-bold text-brand-primary-text transition-colors hover:bg-hef-jade hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-hef-jade focus-visible:outline-none"
              >
                <Newspaper className="size-4 shrink-0" aria-hidden="true" />
                <UiText>Xem tin tức khác</UiText>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </section>
            <NewsSidebarAds promotions={promotions} sticky />
          </aside>
        </div>
      </div>
    </div>
  );
}
