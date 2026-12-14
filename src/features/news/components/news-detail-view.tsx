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
import parse, { Text } from "html-react-parser";
import { PageHero, pageHeroTitle } from "@/components/common/page-hero";
import { NewsSidebarAds } from "./news-sidebar-ads";
import {
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  Share2,
  Tag,
  Check,
  ChevronRight,
  ShieldCheck,
  Printer,
  Sparkles,
  Layers,
  Newspaper,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatVietnameseDate } from "@/lib/format-date";
import type { NewsItem } from "../types/news.types";
import { isRichNewsContent } from "../data/news-content-format";
import { UiText, TranslatedText, useContributorName } from "@/features/i18n/client";

interface NewsDetailViewProps {
  article: NewsItem;
  relatedArticles: NewsItem[];
  allArticles?: NewsItem[];
  prevArticle?: NewsItem | null;
  nextArticle?: NewsItem | null;
}

/**
 * Helper parse nội dung bài viết sang Typography học thuật chuẩn mực
 */
function renderArticleContent(content: string) {
  if (!content) return null;

  const blocks = content.trim().split(/\n\s*\n/);

  return blocks.map((block, idx) => {
    const trimmed = block.trim();

    // Tiêu đề H2 (##)
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-brand-primary-text pt-6 pb-2.5 border-b border-border flex items-center gap-2.5"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-hef-gold shrink-0" />
          <span>
            <TranslatedText>{trimmed.replace(/^##\s+/, "")}</TranslatedText>
          </span>
        </h2>
      );
    }

    // Tiêu đề H3 (###)
    if (trimmed.startsWith("### ")) {
      return (
        <h3 key={idx} className="text-lg sm:text-xl font-serif font-bold text-foreground pt-4 pb-1">
          <TranslatedText>{trimmed.replace(/^###\s+/, "")}</TranslatedText>
        </h3>
      );
    }

    // Khối trích dẫn danh ngôn / Blockquote (>)
    if (trimmed.startsWith("> ")) {
      const quoteText = trimmed.replace(/^>\s+/, "");
      return (
        <blockquote
          key={idx}
          className="my-6 p-6 sm:p-7 rounded-2xl bg-background border-l-4 border-hef-gold text-brand-primary-text italic font-serif text-base sm:text-lg lg:text-xl leading-relaxed shadow-2xs space-y-2"
        >
          <p>
            &ldquo;
            <TranslatedText>
              {quoteText
                .replace(/—\s*\*(.*?)\*/g, "")
                .replace(/^"/, "")
                .replace(/"$/, "")}
            </TranslatedText>
            &rdquo;
          </p>
          {quoteText.includes("—") && (
            <footer className="text-xs sm:text-sm font-sans font-bold text-brand-accent-ink not-italic text-right pt-1">
              <TranslatedText>{quoteText.slice(quoteText.indexOf("—"))}</TranslatedText>
            </footer>
          )}
        </blockquote>
      );
    }

    // Danh sách có thứ tự (1. , 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = trimmed.split(/\n(?=\d+\.\s+)/);
      return (
        <ol key={idx} className="space-y-4 my-5 pl-1">
          {items.map((item, itemIdx) => {
            const cleanItem = item.replace(/^\d+\.\s+/, "");
            const parts = cleanItem.split(/(\*\*.*?\*\*)/g);
            return (
              <li
                key={itemIdx}
                className="flex items-start gap-3.5 text-base sm:text-lg text-foreground leading-relaxed"
              >
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-hef-jade text-primary-foreground font-bold text-xs shrink-0 mt-0.5 shadow-2xs">
                  {itemIdx + 1}
                </span>
                <span className="flex-1">
                  {parts.map((p, pIdx) => {
                    if (p.startsWith("**") && p.endsWith("**")) {
                      return (
                        <strong key={pIdx} className="font-bold text-brand-primary-text">
                          <TranslatedText>{p.slice(2, -2)}</TranslatedText>
                        </strong>
                      );
                    }
                    return <TranslatedText key={pIdx}>{p}</TranslatedText>;
                  })}
                </span>
              </li>
            );
          })}
        </ol>
      );
    }

    // Đoạn văn thông thường có hỗ trợ bôi đậm **...**
    const parts = trimmed.split(/(\*\*.*?\*\*)/g);
    return (
      <p
        key={idx}
        className="text-base sm:text-lg text-foreground leading-relaxed text-justify space-y-1"
      >
        {parts.map((p, pIdx) => {
          if (p.startsWith("**") && p.endsWith("**")) {
            return (
              <strong key={pIdx} className="font-bold text-foreground">
                <TranslatedText>{p.slice(2, -2)}</TranslatedText>
              </strong>
            );
          }
          return <TranslatedText key={pIdx}>{p}</TranslatedText>;
        })}
      </p>
    );
  });
}

export function NewsDetailView({
  article,
  relatedArticles,
  allArticles = [],
  prevArticle,
  nextArticle,
}: NewsDetailViewProps) {
  const authorName = useContributorName(article.author.name);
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
      <PageHero image={article.coverImage} contentClassName="space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge className="bg-hef-jade text-primary-foreground text-xs font-bold px-3.5 py-1 border border-hef-gold/40 shadow-xs">
            <Sparkles className="w-3 h-3 text-hef-gold mr-1.5" />
            <TranslatedText>{article.categoryName}</TranslatedText>
          </Badge>
          {article.isFeatured && (
            <Badge
              variant="outline"
              className="border-brand-divider bg-brand-accent-light text-brand-on-accent-light text-xs font-bold px-3 py-1"
            >
              <UiText>Nghiên cứu tiêu điểm</UiText>
            </Badge>
          )}
        </div>

        <h1 className={pageHeroTitle}>
          <TranslatedText>{article.title}</TranslatedText>
        </h1>
      </PageHero>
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
              onClick={handleCopyLink}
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
              onClick={handlePrint}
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
            <article className="h-full bg-card rounded-3xl border-2 border-border shadow-xl p-6 sm:p-10 lg:p-12 xl:p-14 space-y-8">
              {/* Thông tin tác giả & Thời gian xuất bản */}
              <div className="pt-3 pb-5 border-y border-border/80 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-hef-jade/10 border border-hef-gold/50 flex items-center justify-center font-serif font-bold text-brand-primary-text text-base shrink-0 shadow-2xs">
                    {authorName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-brand-primary-text flex items-center gap-1.5 text-sm sm:text-base">
                      <span>{authorName}</span>
                      <ShieldCheck className="w-4 h-4 text-hef-gold" />
                    </div>
                    <div className="text-xs text-brand-support-text">
                      <TranslatedText>{article.author.title}</TranslatedText> •{" "}
                      <TranslatedText>{article.author.organization || "HEF"}</TranslatedText>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs sm:text-sm text-brand-support-text font-medium">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-hef-gold" />
                    {formatVietnameseDate(article.publishedAt)}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-700" />
                    {article.readingMinutes}
                    <UiText> phút đọc</UiText>
                  </span>
                </div>
              </div>

              {/* Đoạn Sapo mở đầu */}
              {article.sapo && (
                <div className="p-6 sm:p-7 rounded-2xl bg-background border-l-4 border-hef-jade shadow-2xs">
                  <p className="text-base sm:text-lg lg:text-xl font-medium text-foreground leading-relaxed italic">
                    <TranslatedText>{article.sapo}</TranslatedText>
                  </p>
                </div>
              )}

              {/* Nội dung toàn văn bài nghiên cứu / tin tức */}
              <div className="min-w-0 space-y-6 border-t border-border/60 pt-4 [&_video]:my-4 [&_video]:block [&_video]:aspect-video [&_video]:w-full [&_video]:max-w-full [&_video]:rounded-lg [&_video]:bg-black">
                {isRichNewsContent(article.content) ? (
                  <div className="space-y-4 leading-relaxed text-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-hef-gold [&_blockquote]:bg-muted [&_blockquote]:px-4 [&_blockquote]:py-3 [&_blockquote]:italic [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-sm [&_figcaption]:text-muted-foreground [&_figure]:max-w-full [&_figure]:overflow-x-auto [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-bold [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:bg-muted [&_th]:p-2 [&_ul]:list-disc [&_ul]:pl-6">
                    {parse(article.content, {
                      replace(node) {
                        if (node instanceof Text && node.data.trim()) {
                          return <>{node.data.match(/^\s*/)?.[0]}<TranslatedText>{node.data.trim()}</TranslatedText>{node.data.match(/\s*$/)?.[0]}</>;
                        }
                      },
                    })}
                  </div>
                ) : renderArticleContent(article.content)}
              </div>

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
                  onClick={handleCopyLink}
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
            <NewsSidebarAds />
          </aside>
        </div>
      </div>
    </div>
  );
}
