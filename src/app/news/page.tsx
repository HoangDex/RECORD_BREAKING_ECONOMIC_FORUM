import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

export const dynamic = "force-dynamic";

const defaultMetadata: Metadata = {
  title: "Tin tức, Nghiên cứu & Góc nhìn Chuyên gia | Heritage Economy Forum",
  description:
    "Cập nhật các hoạt động mới nhất, công trình nghiên cứu, góc nhìn chuyên gia và mô hình kinh tế di sản văn hóa bền vững.",
  openGraph: {
    title: "Tin tức, Nghiên cứu & Góc nhìn Chuyên gia | Heritage Economy Forum",
    description: "Cập nhật bài viết học thuật, kinh nghiệm thực tiễn và chính sách di sản.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("news", defaultMetadata);
}

export default async function NewsPage() {
  const page = await requirePublicPage("news");
  return <CmsPageContent page={page} />;
}
