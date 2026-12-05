import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

const defaultMetadata: Metadata = {
  title: "Kỳ Diễn đàn Kinh tế Di sản 2026 | Heritage Economy Forum",
  description:
    "Chương trình chính thức Diễn đàn Kinh tế Di sản 2026: 04 phiên nghị sự, trục thời gian, danh sách diễn giả đầu ngành, thư viện kỷ yếu nghiên cứu và đối tác ban tổ chức.",
  openGraph: {
    title: "Kỳ Diễn đàn Kinh tế Di sản 2026 | Heritage Economy Forum",
    description:
      "Di sản kiến tạo giá trị – Phát triển hướng tương lai. 18-20/11/2026 tại Hoàng thành Thăng Long, Hà Nội.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("forum", defaultMetadata);
}

export default async function ForumPage() {
  const page = await requirePublicPage("forum");
  return <CmsPageContent page={page} />;
}
