import { Metadata } from "next";
import { correctRecordForumSpelling } from "@/config/site";
import { notFound } from "next/navigation";
import { NewsDetailView } from "@/features/news/components/news-detail-view";
import { newsRepository } from "@/features/news/repositories/news.repository";
import { cachePublicRead } from "@/lib/public-content-cache";

const readArticle = cachePublicRead("news-article", (slug: string) => newsRepository.getArticleBySlug(slug));
const readArticleSummaries = cachePublicRead("news-summaries", () => newsRepository.getArticleSummaries());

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
  const decodedSlug = decodeURIComponent(slug);
  const article = await readArticle(decodedSlug);
  if (!article) return { title: "Không tìm thấy bài viết" };

  const title = correctRecordForumSpelling(article.title);
  const description = correctRecordForumSpelling(article.sapo);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [article.coverImage],
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const [article, allArticles] = await Promise.all([
    readArticle(decodedSlug),
    readArticleSummaries(),
  ]);
  if (!article) notFound();
  const currentIndex = allArticles.findIndex(
    (a) => a.slug.toLowerCase() === article.slug.toLowerCase()
  );
  const prevArticle = currentIndex > 0 ? allArticles[currentIndex - 1] : null;
  const nextArticle = currentIndex >= 0 && currentIndex < allArticles.length - 1 ? allArticles[currentIndex + 1] : null;

  const related = await newsRepository.getRelatedArticles(article.slug, article.category, allArticles);

  return (
    <NewsDetailView
      article={article}
      relatedArticles={related}
      prevArticle={prevArticle}
      nextArticle={nextArticle}
    />
  );
}
