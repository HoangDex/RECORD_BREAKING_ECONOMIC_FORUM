/**
 * LAYER 3: DATA ACCESS / REPOSITORY CHO KỲ DIỄN ĐÀN (FORUM EDITIONS)
 * Cung cấp dữ liệu chuẩn mực theo Đề án Mục 07. DIỄN ĐÀN – FORUM
 */

import type { ForumEdition, ForumResource, ForumTimelineSlot, IForumRepository } from "../types/forum-edition.types";
import type { PagePropsMap } from "@/features/pages/types/page.types";
import { defaultForumYear, forumCalendarYears, forumEventDetailsSchema, getForumDates } from "../data/forum-event-details";
import { forumDownloadUrl, forumResourceCategory } from "../data/forum-editor-content";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { forumSessionRepository } from "./forum-session.repository";

import { HEF_2026_EDITION } from "../data/forum-fallback.data";
import { buildForumProgram, toForumSpeaker } from "../data/forum-program";

const resourceTypes = ["pdf", "doc", "docx", "video", "report"] as const;

export class ForumEditionRepository implements IForumRepository {
  async getEditionByYear(year: number, override?: PagePropsMap): Promise<ForumEdition | null> {
    try {
      const props = override ?? (await pageRepository.findBySlug("forum"))?.props ?? {};
      const heroSec = props.hero || {};
      const isLegacyYear = year === defaultForumYear;
      const details = forumEventDetailsSchema.safeParse(heroSec.forumCalendars?.[year] ?? (isLegacyYear ? heroSec.forumEvent : undefined)).data;
      if (!isLegacyYear && !details) return null;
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
        props.speakers?.visibleIds,
        year,
      );

      const heroStats = Array.isArray(heroSec.stats) ? heroSec.stats : [];

      const dates = details && getForumDates(details);
      return {
        ...HEF_2026_EDITION,
        id: isLegacyYear ? HEF_2026_EDITION.id : "hef-edition-" + year,
        slug: String(year),
        year,
        title: details?.title || heroSec.title || HEF_2026_EDITION.title,
        theme: details?.theme || heroSec.quote || heroSec.subtitle || HEF_2026_EDITION.theme,
        isDateConfirmed: details?.confirmed ?? (isLegacyYear && (heroSec.isDateConfirmed ?? HEF_2026_EDITION.isDateConfirmed)),
        organizer: details?.organizer || heroSec.organizer || HEF_2026_EDITION.organizer,
        startDateIso: dates?.startDateIso || "",
        endDateIso: dates?.endDateIso || "",
        hasStructuredSchedule: Boolean(dates?.startDateIso),
        datesText: dates?.datesText || (isLegacyYear ? heroStats[0]?.value || HEF_2026_EDITION.datesText : ""),
        venueName: details?.venue || (isLegacyYear ? heroStats[1]?.value || HEF_2026_EDITION.venueName : ""),
        venueAddress: details?.venue || details?.address ? details.address : (isLegacyYear ? heroStats[2]?.value || HEF_2026_EDITION.venueAddress : ""),
        showVenueAddress: Boolean(details?.address),
        locality: details?.locality,
        organizerUrl: details?.organizerUrl,
        notice: details?.notice,
        noticeVisible: details?.noticeVisible,
        scaleDescription: heroStats.find((stat) => /quy mô/i.test(stat.label ?? ""))?.value || heroStats[3]?.value || HEF_2026_EDITION.scaleDescription,
        timeline: !isLegacyYear ? [] : props.timeline?.groups?.flatMap((group, day) =>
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
          return {
            id: `resource-${index + 1}`,
            title: card.title ?? "",
            type,
            fileSize: card.subBadge ?? "",
            downloadUrl: forumDownloadUrl(card.href),
            category: forumResourceCategory(card, index),
          };
        }).filter(({ title }) => title) ?? HEF_2026_EDITION.resources,
        ...program,
      };
    } catch {
      return year === defaultForumYear ? { ...HEF_2026_EDITION, ...buildForumProgram(undefined, [], []) } : null;
    }
  }

  async getEditionYears() {
    const page = await pageRepository.findBySlug("forum");
    return forumCalendarYears(page?.props.hero?.forumCalendars);
  }

  async getAllEditions(): Promise<ForumEdition[]> {
    const page = await pageRepository.findBySlug("forum");
    const editions = await Promise.all(forumCalendarYears(page?.props.hero?.forumCalendars).map((year) => this.getEditionByYear(year, page?.props)));
    return editions.filter((edition) => edition !== null);
  }
}

export const forumEditionRepository = new ForumEditionRepository();
