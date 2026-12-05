/**
 * LAYER 5: CATALOG OVERVIEW API (/api/catalog)
 * Cung cấp danh sách các thực thể danh mục (News, HeritageProject, Organization, Speaker, Award)
 * để Admin CMS có thể chọn nhanh các `ids: string[]` gắn vào từng Section của Page.props.
 */

import { apiSuccess, apiError } from "@/lib/api-response";
import { masterDataService } from "@/features/pages/services/master-data.service";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { forumSessionRepository } from "@/features/forum/repositories/forum-session.repository";
import { HEF_2026_EDITION } from "@/features/forum/data/forum-fallback.data";

export async function GET(request: Request) {
  const denied = await cmsApiAccess();
  if (denied) return denied;
  try {
    const includeSessions = new URL(request.url).searchParams.get("include") === "forum-sessions";
    const [overview, forumSessions] = await Promise.all([
      masterDataService.getMasterDataOverview(false),
      includeSessions ? forumSessionRepository.list(HEF_2026_EDITION.year) : undefined,
    ]);
    return apiSuccess({ ...overview, forumSessions }, {
      message: "Lấy danh mục dữ liệu dùng chung thành công",
    });
  } catch (error) {
    return apiError(
      error instanceof Error ? error.message : "Lỗi máy chủ khi tải danh mục dữ liệu",
      500
    );
  }
}
