import { masterDataService } from "@/features/pages/services/master-data.service";
import { MasterDataCatalogView } from "@/features/pages/components/master-data-catalog-view";
import { catalogTabs, type CatalogTab } from "@/features/pages/components/master-data-catalog-config";
import { HEF_2026_EDITION } from "@/features/forum/data/forum-fallback.data";
import { forumSessionRepository } from "@/features/forum/repositories/forum-session.repository";

export const metadata = {
  title: "Danh mục | Quản trị HEF",
  description:
    "Quản trị các thực thể dữ liệu quan hệ dùng chung (Đối tác, Dự án, Tin tức, Diễn giả, Giải thưởng) lưu trong PostgreSQL và tái sử dụng trên toàn bộ 7 trang web.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminMasterDataPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { tab } = await searchParams;
  const activeTab = typeof tab === "string" && Object.hasOwn(catalogTabs, tab) ? tab as CatalogTab : "projects";

  const data = await Promise.all([
    masterDataService.getMasterDataOverview(false),
    activeTab === "forum-sessions" ? forumSessionRepository.list() : undefined,
  ]).then(([overview, forumSessions]) => ({
    ...overview,
    forumSessions,
    forumEditions: [{ id: String(HEF_2026_EDITION.year), name: `Kỳ Diễn đàn ${HEF_2026_EDITION.year}` }],
  })).catch((error) => {
    console.error("Không thể tải danh mục quản trị", error);
    return null;
  });
  return data ? <MasterDataCatalogView data={data} activeTab={activeTab} /> : (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl font-bold text-primary">Danh mục</h1>
      <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm text-destructive">
        Không thể tải danh mục. Kiểm tra kết nối và các bảng trong cơ sở dữ liệu.
      </p>
    </div>
  );
}
