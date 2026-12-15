import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { replaceLegacySiteName } from "@/config/site";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { publicPageData } from "@/features/pages/services/public-page-data.service";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { requirePublicPage } from "@/features/pages/services/public-page.service";

interface ForumPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ForumPageProps): Promise<Metadata> {
  const { slug } = await params;

  // 1. Hỗ trợ theo năm (ví dụ /forum/2026)
  const numYear = parseInt(slug, 10);
  if (!isNaN(numYear) && numYear >= 2000 && numYear <= 2100) {
    const [edition, { brand }] = await Promise.all([publicPageData.edition(numYear), getPublicSiteSettings()]);
    if (edition) {
      return {
        title: `Kỳ ${brand.subtitle} ${numYear}`,
        description: `Toàn cảnh chương trình, các phiên nghị sự, tham luận và kết quả kỳ ${brand.subtitle} năm ${numYear}.`,
      };
    }
  }

  // 2. Tìm theo danh sách tất cả các kỳ
  const allEditions = await publicPageData.editions();
  const matched = allEditions.find(
    (e) => e.year.toString() === slug || e.title.toLowerCase().includes(slug.toLowerCase())
  );
  if (matched) {
    return {
      title: replaceLegacySiteName(matched.title),
      description: replaceLegacySiteName(matched.theme),
    };
  }

  return { title: "Không tìm thấy kỳ diễn đàn" };
}

export default async function ForumEditionPage({ params }: ForumPageProps) {
  const { slug } = await params;

  // 1. Hỗ trợ tìm theo năm (ví dụ /forum/2026)
  const numYear = parseInt(slug, 10);
  if (!isNaN(numYear) && numYear >= 2000 && numYear <= 2100) {
    const edition = await publicPageData.edition(numYear);
    if (edition) {
      return <CmsPageContent page={await requirePublicPage("forum")} forumEdition={edition} />;
    }
  }

  // 2. Hỗ trợ tìm trong danh sách kỳ diễn đàn
  const allEditions = await publicPageData.editions();
  const matched = allEditions.find(
    (e) => e.year.toString() === slug || e.title.toLowerCase().includes(slug.toLowerCase())
  );
  if (matched) {
    return <CmsPageContent page={await requirePublicPage("forum")} forumEdition={matched} />;
  }

  notFound();
}
