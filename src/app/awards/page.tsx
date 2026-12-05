import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

const defaultMetadata: Metadata = {
  title: "Giải thưởng Phát triển Bền vững Chủ động | Heritage Economy Forum",
  description:
    "Kiến tạo giá trị – Phụng sự vị nhân sinh. Tìm hiểu 08 hạng mục, bộ tiêu chí định lượng và quy trình 7 bước xét chọn Giải thưởng Phát triển Bền vững Chủ động 2026.",
  openGraph: {
    title: "Giải thưởng Phát triển Bền vững Chủ động | Heritage Economy Forum",
    description:
      "Kiến tạo giá trị – Phụng sự vị nhân sinh. Vinh danh các sáng kiến kinh tế di sản xuất sắc.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("awards", defaultMetadata);
}

export default async function AwardsPage() {
  const page = await requirePublicPage("awards");
  return <CmsPageContent page={page} />;
}
