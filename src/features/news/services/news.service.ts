/**
 * LAYER 4: SERVICE CHO MODULE TIN TỨC
 */

import type { PagePropsMap } from "@/features/pages/types/page.types";
import { newsRepository } from "../repositories/news.repository";
import type { NewsCategorySlug, NewsItem, NewsPageData, INewsService } from "../types/news.types";

export class NewsService implements INewsService {
  async getNewsPageData(props?: PagePropsMap): Promise<NewsPageData> {
    return newsRepository.getNewsPageData(props);
  }

  async getArticle(slug: string): Promise<NewsItem | null> {
    return newsRepository.getArticleBySlug(slug);
  }

  async getRelatedArticles(currentSlug: string, category: NewsCategorySlug): Promise<NewsItem[]> {
    return newsRepository.getRelatedArticles(currentSlug, category);
  }

  async getAllArticles(): Promise<NewsItem[]> {
    return newsRepository.getAllArticles();
  }
}

export const newsService = new NewsService();
