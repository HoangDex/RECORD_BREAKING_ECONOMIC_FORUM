import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

export const dynamic = "force-dynamic";

const defaultMetadata: Metadata = {
  title: "Liên hệ & Tiếp nhận Yêu cầu",
  description:
    `Cổng tiếp nhận đăng ký tham dự, đăng ký diễn giả, đề xuất dự án, tài trợ và hợp tác chiến lược cùng ${siteConfig.vietnameseName}.`,
  openGraph: {
    title: "Liên hệ & Tiếp nhận Yêu cầu",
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
