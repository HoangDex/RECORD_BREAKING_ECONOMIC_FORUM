import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

// Tối ưu hóa hiệu năng render: Kích hoạt Incremental Static Regeneration (ISR) mỗi 60s
export const revalidate = 60;

const defaultMetadata: Metadata = {
  title: "Diễn đàn Kinh tế Di sản | Heritage Economy Forum",
  description:
    "Di sản kiến tạo giá trị – Phát triển hướng tương lai. Nền tảng kết nối tri thức, nguồn lực và sáng kiến phát huy giá trị di sản, thúc đẩy kinh tế sáng tạo và phát triển bền vững.",
  openGraph: {
    title: "Diễn đàn Kinh tế Di sản | Heritage Economy Forum",
    description:
      "Di sản kiến tạo giá trị – Phát triển hướng tương lai. Nền tảng đối thoại và kết nối uy tín về kinh tế di sản tại Việt Nam.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("home", defaultMetadata);
}

export default async function HomePage() {
  const page = await requirePublicPage("home");
  return <CmsPageContent page={page} />;
}
