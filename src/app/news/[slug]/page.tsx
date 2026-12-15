import { Metadata } from "next";
import { correctRecordForumSpelling } from "@/config/site";
import { notFound, redirect } from "next/navigation";
import { NewsDetailView } from "@/features/news/components/news-detail-view";
import { newsRepository } from "@/features/news/repositories/news.repository";
import { readArticleAdvertisements } from "@/features/news/repositories/news-advertisements.repository";
import { cachePublicRead } from "@/lib/public-content-cache";

const readArticle = cachePublicRead("news-article-title-slug", (slug: string) => newsRepository.getArticleBySlug(slug));
const readArticleSummaries = cachePublicRead("news-summaries-title-slug", () => newsRepository.getArticleSummaries());

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = await readArticleSummaries();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await readArticle(slug);
  if (!article) return { title: "Không tìm thấy bài viết" };

  const title = correctRecordForumSpelling(article.title);
  const description = correctRecordForumSpelling(article.sapo);
  return {
    title,
    description,
    alternates: { canonical: "/news/" + article.slug },
    openGraph: {
      title,
      description,
      images: [article.coverImage],
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await readArticle(slug);
  if (!article) notFound();
  if (slug !== article.slug) redirect("/news/" + article.slug);

  const [allArticles, promotions] = await Promise.all([
    readArticleSummaries(),
    readArticleAdvertisements(article.id).catch(() => []),
  ]);
  const currentIndex = allArticles.findIndex(
    (a) => a.slug.toLowerCase() === article.slug.toLowerCase()
  );
  const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
  const nextArticle = currentIndex >= 0 && currentIndex < allArticles.length - 1 ? allArticles[currentIndex + 1] : null;

  const related = await newsRepository.getRelatedArticles(article.slug, article.category, allArticles);

  return (
    <NewsDetailView
      article={article}
      promotions={promotions}
      relatedArticles={related}
      prevArticle={prevArticle}
      nextArticle={nextArticle}
    />
  );
}
