/**
 * LAYER 5: CATALOG OVERVIEW API (/api/catalog)
 * Cung cấp danh sách các thực thể danh mục (News, HeritageProject, Organization, Speaker, Award)
 * để Admin CMS có thể chọn nhanh các `ids: string[]` gắn vào từng Section của Page.props.
 */

import { aboutService } from "@/features/about/services/about.service";
import { rosterAssignments } from "@/features/about/data/resolve-people-roster";
import { apiSuccess, apiError } from "@/lib/api-response";
import { masterDataService } from "@/features/pages/services/master-data.service";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { forumService } from "@/features/forum/services/forum.service";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { forumSessionRepository } from "@/features/forum/repositories/forum-session.repository";
import { resolveActiveForumYear } from "@/features/forum/data/forum-event-details";
import { getOrderedForumSessions } from "@/features/forum/data/forum-program";
import type { ForumTimelineOptions } from "@/features/forum/data/forum-timeline";

export async function GET(request: Request) {
  const denied = await cmsApiAccess();
  if (denied) return denied;
  try {
    const include = new URL(request.url).searchParams.get("include");
    if (include === "speakers") {
      return apiSuccess({ speakers: await masterDataRepository.getSpeakers(false) });
    }

    if (include === "about-personnel") {
      const [speakers, about] = await Promise.all([
        masterDataRepository.getSpeakers(false),
        aboutService.getAboutPageData(),
      ]);
      return apiSuccess({
        speakers,
        personnelDefaults: {
          council: rosterAssignments(about.councilRoster),
          executive: rosterAssignments(about.executiveRoster),
        },
      });
    }

    if (include === "forum-timeline") {
      const page = await pageRepository.findBySlug("forum");
      if (!page) return apiError("Không tìm thấy trang Diễn đàn.", 404);
      const year = resolveActiveForumYear(page.props.hero?.activeForumYear, page.props.hero?.forumCalendars);
      const managed = await forumSessionRepository.list(year);
      const records = new Map(managed.map((session) => [session.id, session.updatedAt]));
      const revision = page.updatedAt;
      if (!revision) return apiError("Chưa đọc được dữ liệu đã lưu của trang Diễn đàn.", 503);
      const sessions = getOrderedForumSessions(page.props.sessions ?? page.props.FORUM_SESSIONS, managed, year)
        .filter(({ hidden }) => !hidden)
        .map(({ session: { id, title, date, timeRange, room } }) => ({
          id, title, date, timeRange, room,
          source: records.has(id) ? "catalog" as const : "page" as const,
          revision: records.get(id) ?? revision,
        }));
      return apiSuccess({ year, sessions } satisfies ForumTimelineOptions);
    }

    if (include === "forum-agenda") {
      const page = await pageRepository.findBySlug("forum");
      const edition = await forumService.getActiveEdition(page?.props);
      const sessions = page?.isPublished && page.props.sessions?.isVisible !== false ? edition.sessions : [];
      return apiSuccess({
        forumAgenda: {
          year: edition.year,
          sessions: sessions.map(({ id, title, date }) => ({ id, title, date })),
        },
      });
    }

    if (include === "forum-speaker-order") {
      const [speakers, edition] = await Promise.all([
        masterDataRepository.getSpeakers(false),
        forumService.getActiveEdition(),
      ]);
      return apiSuccess({ speakers, forumSpeakerOrder: edition.speakers.map(({ id }) => id) });
    }

    if (include === "forum-sessions") {
      const [speakers, forumSessions, home] = await Promise.all([
        masterDataRepository.getSpeakers(false),
        forumSessionRepository.list(),
        pageRepository.findBySlug("home"),
      ]);
      return apiSuccess({ speakers, forumSessions, homeSessionIdsByYear: home?.props.event?.homeSessionIdsByYear });
    }

    const overview = await masterDataService.getMasterDataOverview(false);
    return apiSuccess(overview, {
      message: "Lấy danh mục dữ liệu dùng chung thành công",
    });
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : "Lỗi máy chủ khi tải danh mục dữ liệu",
      500
    );
  }
}
