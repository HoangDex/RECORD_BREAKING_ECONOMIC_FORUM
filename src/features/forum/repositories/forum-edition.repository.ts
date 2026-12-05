/**
 * LAYER 3: DATA ACCESS / REPOSITORY CHO KỲ DIỄN ĐÀN (FORUM EDITIONS)
 * Cung cấp dữ liệu chuẩn mực theo Đề án Mục 07. DIỄN ĐÀN – FORUM
 */

import type { ForumEdition, ForumResource, ForumTimelineSlot, IForumRepository } from "../types/forum-edition.types";
import type { PagePropsMap } from "@/features/pages/types/page.types";
import { publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { forumSessionRepository } from "./forum-session.repository";

import { HEF_2026_EDITION } from "../data/forum-fallback.data";
import { buildForumProgram, toForumSpeaker } from "../data/forum-program";

const resourceTypes = ["pdf", "doc", "video", "report"] as const;
const resourceCategories = ["ky-yeu", "bao-cao", "tham-luan"] as const;

export class ForumEditionRepository implements IForumRepository {
  async getEditionByYear(year: number, override?: PagePropsMap): Promise<ForumEdition | null> {
    if (year === 2026) {
      try {
        const props = override ?? (await pageRepository.findBySlug("forum"))?.props ?? {};
        const heroSec = props.hero || {};
        const speakerIds = Array.isArray(props.speakers?.ids) ? props.speakers.ids : [];

        const [speakers, managedSessions] = await Promise.all([
          masterDataRepository.getSpeakers(),
          forumSessionRepository.list(year).catch(() => []),
        ]);
        const catalog = speakers.map(toForumSpeaker);

        const program = buildForumProgram(
          props.sessions ?? props.FORUM_SESSIONS,
          catalog,
          speakerIds,
          managedSessions,
          props.speakers?.visibleIds
        );

        const heroStats = Array.isArray(heroSec.stats) ? heroSec.stats : [];

        return {
          ...HEF_2026_EDITION,
          title: heroSec.title || HEF_2026_EDITION.title,
          theme: heroSec.quote || heroSec.subtitle || HEF_2026_EDITION.theme,
          datesText: heroStats[0]?.value || HEF_2026_EDITION.datesText,
          venueName: heroStats[1]?.value || HEF_2026_EDITION.venueName,
          venueAddress: heroStats[2]?.value || HEF_2026_EDITION.venueAddress,
          scaleDescription: heroStats[3]?.value || HEF_2026_EDITION.scaleDescription,
          timeline: props.timeline?.groups?.flatMap((group, day) =>
            (group.cards ?? []).map((card, index): ForumTimelineSlot => ({
              id: `timeline-${day + 1}-${index + 1}`,
              period: Number(card.subtitle?.match(/^\s*(\d{1,2})[:h]/i)?.[1] ?? 0) >= 12 ? "afternoon" : "morning",
              title: card.title ?? "",
              time: card.subtitle ?? "",
              speakerOrChair: card.note ?? "",
              room: card.subBadge ?? "",
              dayLabel: [group.badge, group.title].filter(Boolean).join(" · "),
              sessionOrder: index + 1,
            })).filter(({ title }) => title)
          ) ?? HEF_2026_EDITION.timeline,
          resources: props.resources?.cards?.map((card, index): ForumResource => {
            const type = resourceTypes.find((item) => item === card.badge?.toLowerCase()) ?? "pdf";
            const link = publicLinkSchema.safeParse(card.href);
            return {
              id: `resource-${index + 1}`,
              title: card.title ?? "",
              type,
              fileSize: card.subBadge ?? "",
              downloadUrl: link.success ? link.data : "",
              category: resourceCategories[index] ?? "tham-luan",
            };
          }).filter(({ title }) => title) ?? HEF_2026_EDITION.resources,
          ...program,
        };
      } catch {
        // Fallback
      }
      return { ...HEF_2026_EDITION, ...buildForumProgram(undefined, [], []) };
    }
    return null;
  }

  async getAllEditions(): Promise<ForumEdition[]> {
    const edition = await this.getEditionByYear(2026);
    return edition ? [edition] : [];
  }
}

export const forumEditionRepository = new ForumEditionRepository();
