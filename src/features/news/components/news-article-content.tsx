"use client";

import parse, { Text } from "html-react-parser";
import { Calendar, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero, pageHeroTitle } from "@/components/common/page-hero";
import { Badge } from "@/components/ui/badge";
import { UiText, TranslatedText, useContributorName } from "@/features/i18n/client";
import { formatVietnameseDate } from "@/lib/format-date";
import { isRichNewsContent } from "../data/news-content-format";
import type { NewsItem } from "../types/news.types";

export type NewsArticlePresentation = Pick<NewsItem,
  "title" | "coverImage" | "categoryName" | "isFeatured" | "author" | "publishedAt" | "readingMinutes" | "sapo" | "content"
>;

export const newsArticleCardClass = "h-full space-y-8 rounded-3xl border-2 border-border bg-card p-6 shadow-xl sm:p-10 lg:p-12 xl:p-14";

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

export function NewsArticleHero({ article }: { article: NewsArticlePresentation }) {
  return (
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
  );
}

export function NewsArticleContent({ article }: { article: NewsArticlePresentation }) {
  const authorName = useContributorName(article.author.name);

  return (
    <>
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
            {formatVietnameseDate(article.publishedAt) || "Chưa xuất bản"}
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
    </>
  );
}
