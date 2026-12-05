import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

const defaultMetadata: Metadata = {
  title: "Danh mục Dự án & Mô hình Kinh tế Di sản | Heritage Economy Forum",
  description:
    "Cơ sở dữ liệu các sáng kiến, mô hình thực hành bảo tồn thích ứng và phát triển kinh tế di sản điển hình trên cả nước.",
  openGraph: {
    title: "Danh mục Dự án & Mô hình Kinh tế Di sản | Heritage Economy Forum",
    description:
      "Khám phá các mô hình phát huy nguồn lực di sản gắn với du lịch, công nghệ và làng nghề.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("projects", defaultMetadata);
}

export default async function ProjectsPage() {
  const page = await requirePublicPage("projects");
  return <CmsPageContent page={page} />;
}
