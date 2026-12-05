import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

export const dynamic = "force-dynamic";

const defaultMetadata: Metadata = {
  title: "Liên hệ & Tiếp nhận Yêu cầu | Heritage Economy Forum",
  description:
    "Cổng tiếp nhận đăng ký tham dự, đăng ký diễn giả, đề xuất dự án, tài trợ và hợp tác chiến lược cùng Diễn đàn Kinh tế Di sản.",
  openGraph: {
    title: "Liên hệ & Tiếp nhận Yêu cầu | Heritage Economy Forum",
    description: "Kết nối tri thức, nguồn lực và sáng kiến phát triển kinh tế di sản bền vững.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("contact", defaultMetadata);
}

export default async function ContactPage() {
  const page = await requirePublicPage("contact");
  return <CmsPageContent page={page} />;
}
