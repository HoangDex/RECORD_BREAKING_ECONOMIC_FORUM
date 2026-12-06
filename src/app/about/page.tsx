import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

const defaultMetadata: Metadata = {
  title: `Giới thiệu – Về ${siteConfig.vietnameseName}`,
  description:
    "Tìm hiểu về tôn chỉ, tầm nhìn, sứ mệnh, Hội đồng Diễn đàn, Ban Điều hành chuyên trách và mạng lưới đối tác đồng hành kiến tạo giá trị kinh tế di sản văn hóa bền vững.",
  openGraph: {
    title: `Giới thiệu – Về ${siteConfig.vietnameseName}`,
    description: "Tôn chỉ, sứ mệnh, Hội đồng Diễn đàn và mạng lưới đối tác đồng hành tại Việt Nam.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return getPublicPageMetadata("about", defaultMetadata);
}

export default async function AboutPage() {
  const page = await requirePublicPage("about");
  return <CmsPageContent page={page} />;
}
