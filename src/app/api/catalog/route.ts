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
import { forumSessionRepository } from "@/features/forum/repositories/forum-session.repository";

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

    if (include === "forum-sessions") {
      const [speakers, forumSessions] = await Promise.all([
        masterDataRepository.getSpeakers(false),
        forumSessionRepository.list(),
      ]);
      return apiSuccess({ speakers, forumSessions });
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
