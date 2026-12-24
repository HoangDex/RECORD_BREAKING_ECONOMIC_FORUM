/**
 * LAYER 4: BUSINESS LOGIC / SERVICE CHO KỲ DIỄN ĐÀN (FORUM EDITIONS)
 */

import type { PagePropsMap } from "@/features/pages/types/page.types";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { defaultForumYear, resolveActiveForumYear } from "../data/forum-event-details";
import { forumEditionRepository } from "../repositories/forum-edition.repository";
import type { ForumEdition, IForumService } from "../types/forum-edition.types";

export class ForumService implements IForumService {
  async getActiveEdition(props?: PagePropsMap): Promise<ForumEdition> {
    const pageProps = props ?? (await pageRepository.findBySlug("forum"))?.props ?? {};
    const year = resolveActiveForumYear(pageProps.hero?.activeForumYear, pageProps.hero?.forumCalendars);
    const edition = await forumEditionRepository.getEditionByYear(year, pageProps) ??
      await forumEditionRepository.getEditionByYear(defaultForumYear, pageProps);
    if (!edition) {
      throw new Error("Không tìm thấy dữ liệu kỳ diễn đàn hiện tại");
    }
    return edition;
  }

  async getEdition(year: number): Promise<ForumEdition | null> {
    return forumEditionRepository.getEditionByYear(year);
  }

  async getAllEditions(): Promise<ForumEdition[]> {
    return forumEditionRepository.getAllEditions();
  }
}

export const forumService = new ForumService();
