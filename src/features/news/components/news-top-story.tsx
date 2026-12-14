import Link from "@/components/ui/app-link";
import Image from "next/image";
import { Clock, Calendar, ArrowRight, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatVietnameseDate } from "@/lib/format-date";
import type { NewsItem } from "../types/news.types";
import { UiText, TranslatedText, ContributorName } from "@/features/i18n/client";

interface NewsTopStoryProps {
  featured: NewsItem;
  topSide: NewsItem[];
}

export function NewsTopStory({ featured, topSide }: NewsTopStoryProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 1 bài nổi bật lớn bên trái (7 cols) */}
      <div className="lg:col-span-7">
        <Link href={`/news/${featured.slug}`} className="group block lg:h-full">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-brand-divider bg-card shadow-xs transition-all hover:shadow-md lg:h-full">
            {/* Ảnh bìa bài nổi bật */}
            <div className="relative aspect-16/9 w-full shrink-0 overflow-hidden bg-brand-divider/40">
              <Image
                src={featured.coverImage}
                alt={featured.title}
                fill
                priority
                className="object-cover group-hover:scale-103 transition-transform duration-500"
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
              <div className="absolute top-4 left-4">
                <Badge className="bg-hef-jade text-primary-foreground font-semibold shadow-xs">
                  <TranslatedText>{featured.categoryName}</TranslatedText>
                </Badge>
              </div>
            </div>

            {/* Nội dung bài nổi bật */}
            <div className="flex flex-1 flex-col gap-3.5 p-5 sm:p-6">
              <div className="flex items-center gap-3 text-xs text-brand-subtle-text">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-hef-gold" />
                  {formatVietnameseDate(featured.publishedAt)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {featured.readingMinutes}
                  <UiText> phút đọc</UiText>
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-serif font-bold text-hef-charcoal group-hover:text-brand-primary-text transition-colors leading-snug">
                <TranslatedText>{featured.title}</TranslatedText>
              </h2>

              <p className="text-sm text-brand-subtle-text line-clamp-3 leading-relaxed">
                <TranslatedText>{featured.sapo}</TranslatedText>
              </p>

              {/* Tags từ khóa */}
              {featured.tags && featured.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {featured.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-hef-jade/5 text-brand-primary-text text-[11px] font-medium"
                    >
                      #<TranslatedText>{tag}</TranslatedText>
                    </span>
                  ))}
                </div>
              )}

              {/* Tác giả & Link đọc toàn văn */}
              <div className="mt-auto flex items-center justify-between border-t border-brand-divider/70 pt-3.5 text-xs font-semibold text-brand-primary-text">
                <span className="flex items-center gap-1.5 text-brand-subtle-text">
                  <User className="w-3.5 h-3.5 text-hef-gold" />
                  <span>
                    <ContributorName>{featured.author.name}</ContributorName>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 font-bold group-hover:translate-x-1 transition-transform">
                  <UiText>Đọc toàn văn </UiText>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* 5 bài nhỏ bên phải */}
      <div className="flex flex-col gap-3 sm:gap-3.5 lg:col-span-5 lg:gap-3">
        {topSide.map((article) => (
          <Link
            key={article.id}
            href={`/news/${article.slug}`}
            className={`group flex flex-col${topSide.length === 5 ? " lg:grow" : ""}`}
          >
            <div className="flex flex-1 items-start gap-3.5 rounded-xl border border-brand-divider bg-card p-3.5 shadow-2xs transition-all hover:border-hef-jade hover:shadow-xs lg:items-center lg:py-2.5">
              {/* Ảnh thu nhỏ tỉ lệ 4/3 */}
              <div className="relative w-24 sm:w-28 aspect-4/3 rounded-lg overflow-hidden shrink-0 bg-brand-divider/40 border border-brand-divider/50">
                <Image
                  src={article.coverImage}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="120px"
                />
              </div>

              {/* Chi tiết bài viết */}
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <Badge
                    variant="outline"
                    className="border-hef-gold/60 text-brand-primary-text text-[10px] font-semibold px-2 py-0"
                  >
                    <TranslatedText>{article.categoryName}</TranslatedText>
                  </Badge>
                  <span className="text-[10px] text-brand-subtle-text shrink-0">
                    {formatVietnameseDate(article.publishedAt)}
                  </span>
                </div>

                <h3 className="text-xs sm:text-sm font-serif font-bold text-hef-charcoal group-hover:text-brand-primary-text transition-colors line-clamp-2 leading-snug">
                  <TranslatedText>{article.title}</TranslatedText>
                </h3>

                {article.sapo && (
                  <p className="text-[11px] text-brand-subtle-text line-clamp-1 leading-normal">
                    <TranslatedText>{article.sapo}</TranslatedText>
                  </p>
                )}

                <div className="flex items-center gap-2 text-[10px] text-brand-accent-ink font-medium pt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {article.readingMinutes}
                    <UiText> phút đọc</UiText>
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
