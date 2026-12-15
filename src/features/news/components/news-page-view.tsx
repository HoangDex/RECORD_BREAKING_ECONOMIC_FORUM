"use client";

import { LoadingStatus } from "@/components/ui/loading";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import { useState, useEffect, useRef } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { InteractiveCard } from "@/components/animations";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { NewsTopStory } from "./news-top-story";
import { NewsArticleCard } from "./news-article-card";
import type {
  NewsItem,
  NewsPageData,
  NewsFilterCategoryGroup,
  NewsPaginationData,
} from "../types/news.types";
import { UiText, TranslatedText, useLanguage } from "@/features/i18n/client";

interface NewsPageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  heroImage?: string;
  data: NewsPageData;
}

const ITEMS_PER_PAGE = 6;

const DEFAULT_FILTER_GROUPS: NewsFilterCategoryGroup[] = [
  {
    title: "Hoạt động & Chính sách",
    ids: [1, 2],
  },
  {
    title: "Mô hình & Thực tiễn",
    ids: [3],
  },
];

interface NewsFilterFeedSectionProps {
  filterCategories: NewsFilterCategoryGroup[];
  initialPagination?: NewsPaginationData;
  fallbackArticles: NewsItem[];
  directoryArticles?: NewsItem[];
}

function filterArticles(items: NewsItem[], categoryIds: number[], searchQuery: string) {
  const term = searchQuery.trim().toLocaleLowerCase("vi");
  return items.filter((article) =>
    (!categoryIds.length || categoryIds.includes(Number(article.categoryId))) &&
    (!term || `${article.title} ${article.sapo}`.toLocaleLowerCase("vi").includes(term))
  );
}

/**
 * Khu vực Bộ lọc & Lưới bài viết phân trang độc lập:
 * Khi người dùng bấm nút lọc (theo mảng `ids` của Category) hoặc chuyển trang,
 * chỉ gọi riêng `GET /api/news` và CHỈ render lại đúng khu vực này,
 * giữ nguyên phần Hero và Featured News ở phía trên.
 */
function NewsFilterFeedSection({
  filterCategories,
  initialPagination,
  fallbackArticles,
  directoryArticles,
}: NewsFilterFeedSectionProps) {
  const language = useLanguage();
  const translateLabel = (text: string) => language?.t(text) ?? text;
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(initialPagination?.page ?? 1);
  const [fetchedArticles, setArticles] = useState<NewsItem[]>(
    initialPagination?.news ?? fallbackArticles.slice(0, ITEMS_PER_PAGE)
  );
  const [fetchedTotal, setTotalItems] = useState<number>(
    initialPagination?.total ?? fallbackArticles.length
  );
  const [isLoading, setIsLoading] = useState(false);
  const isFirstRender = useRef(true);
  const activeIds = selectedGroupIndex === null ? undefined : filterCategories[selectedGroupIndex]?.ids;
  const curated = directoryArticles != null;
  const matches = curated ? filterArticles(directoryArticles, activeIds ?? [], searchQuery) : undefined;
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const articles = matches?.slice(start, start + ITEMS_PER_PAGE) ?? fetchedArticles;
  const totalItems = matches?.length ?? fetchedTotal;

  useEffect(() => {
    if (curated) return;
    // Lần đầu tiên render đã có sẵn dữ liệu newsPagination từ GET page news, không cần gọi lại API
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let isMounted = true;
    const controller = new AbortController();

    async function fetchFilteredNews() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(ITEMS_PER_PAGE),
        });

        if (activeIds?.length) params.set("categoryIds", activeIds.join(","));

        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

        const res = await fetch(`/api/news?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch filtered news");
        const json = await res.json();

        if (isMounted && Array.isArray(json.data)) {
          setArticles(json.data);
          setTotalItems(json.meta?.pagination?.total ?? json.data.length);
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        const filtered = filterArticles(fallbackArticles, activeIds ?? [], searchQuery);
        if (isMounted) {
          const start = (currentPage - 1) * ITEMS_PER_PAGE;
          setArticles(filtered.slice(start, start + ITEMS_PER_PAGE));
          setTotalItems(filtered.length);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchFilteredNews();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [currentPage, activeIds, searchQuery, fallbackArticles, curated]);

  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  return (
    <div className="pt-6 border-t border-border space-y-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Filter Buttons (từ props.filter.categories, mỗi nút chứa 1 hoặc nhiều Category ID) */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setSelectedGroupIndex(null);
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
              selectedGroupIndex === null
                ? "bg-hef-jade text-primary-foreground"
                : "bg-card text-brand-detail-text border border-border hover:border-hef-jade"
            }`}
          >
            <UiText>Tất cả chuyên mục</UiText>
          </button>
          {filterCategories.map((group, idx) => (
            <button
              key={`${group.title}-${group.ids.join("-")}`}
              type="button"
              onClick={() => {
                setSelectedGroupIndex(idx);
                setCurrentPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                selectedGroupIndex === idx
                  ? "bg-hef-jade text-primary-foreground"
                  : "bg-card text-brand-detail-text border border-border hover:border-hef-jade"
              }`}
            >
              <TranslatedText>{group.title}</TranslatedText>
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-brand-detail-text" />
          <Input
            placeholder={translateLabel("Tìm kiếm bài viết...")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 bg-card border-border rounded-xs text-xs h-9"
          />
        </div>
      </div>

      {isLoading && <LoadingStatus label={translateLabel("Đang tải bài viết…")} />}
      {/* 3-Column Articles Grid */}
      {articles.length > 0 ? (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2 ${
            isLoading ? "opacity-60 transition-opacity" : "opacity-100 transition-opacity"
          }`}
        >
          {articles.map((article) => (
            <div key={article.id} className="h-full">
              <InteractiveCard className="h-full">
                <NewsArticleCard article={article} />
              </InteractiveCard>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-card rounded-xs border border-border text-brand-detail-text text-sm">
          <UiText>Không tìm thấy bài viết nào phù hợp với từ khóa hoặc chuyên mục đã chọn.</UiText>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-border">
          <span className="text-xs text-brand-detail-text">
            <UiText>Trang</UiText> <strong className="text-foreground">{currentPage}</strong> /{" "}
            {totalPages}
            <UiText> (Tổng</UiText> {totalItems}
            <UiText> bài viết)</UiText>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold border border-border bg-card text-foreground hover:border-hef-jade disabled:opacity-40 cursor-pointer rounded-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <UiText>Trước</UiText>
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold border border-border bg-card text-foreground hover:border-hef-jade disabled:opacity-40 cursor-pointer rounded-xs"
            >
              <UiText>Sau</UiText>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function NewsPageView({ data: initialData, sections, previewSection, heroImage }: NewsPageViewProps) {
  const { featuredArticle, hero, newsPagination } = initialData;
  const filterCategories = initialData.filterCategories?.length
    ? initialData.filterCategories
    : DEFAULT_FILTER_GROUPS;

  return (
    <div>
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          hero: (
            <PageHero image={heroImage || featuredArticle?.coverImage} contentClassName="space-y-4">
              {hero?.badge && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xs text-xs font-bold uppercase tracking-widest bg-hef-jade text-primary-foreground">
                  <TranslatedText>{hero?.badge}</TranslatedText>
                </div>
              )}
              <h1 className={pageHeroTitle}>
                <TranslatedText>{hero?.title}</TranslatedText>
              </h1>
              <p className={pageHeroDescription}>
                <TranslatedText>{hero?.description}</TranslatedText>
              </p>
            </PageHero>
          ),
        }}
      />
      <div hidden={previewSection === "hero"} className="container mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-8 sm:py-14">
        <PublicPageSections
          sections={sections}
          previewSection={previewSection}
          blocks={{
            featured_news: featuredArticle && (
              <NewsTopStory featured={featuredArticle} topSide={initialData.topSideArticles} />
            ),
            filter: (
              <NewsFilterFeedSection
                key={initialData.directoryArticles == null ? "automatic" : "chosen"}
                filterCategories={filterCategories}
                initialPagination={newsPagination}
                fallbackArticles={initialData.latestArticles}
                directoryArticles={initialData.directoryArticles}
              />
            ),
          }}
        />
      </div>
    </div>
  );
}
