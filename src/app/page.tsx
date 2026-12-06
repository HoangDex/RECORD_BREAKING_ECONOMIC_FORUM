import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { getPublicPageMetadata, requirePublicPage } from "@/features/pages/services/public-page.service";

const defaultMetadata: Metadata = {
  title: `${siteConfig.vietnameseName} | ${siteConfig.name}`,
  description:
    "Di sản kiến tạo giá trị – Phát triển hướng tương lai. Nền tảng kết nối tri thức, nguồn lực và sáng kiến phát huy giá trị di sản, thúc đẩy kinh tế sáng tạo và phát triển bền vững.",
  openGraph: {
    title: siteConfig.vietnameseName,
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
