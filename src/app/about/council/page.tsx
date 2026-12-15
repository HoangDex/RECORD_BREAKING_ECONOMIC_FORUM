import type { Metadata } from "next";
import Link from "@/components/ui/app-link";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon } from "@/components/icons";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { requirePublicPage } from "@/features/pages/services/public-page.service";
import { publicPageData } from "@/features/pages/services/public-page-data.service";
import { defaultCouncilTitle } from "@/features/about/data/council-copy";
import { CouncilDedicatedView } from "./council-dedicated-view";
import { UiText, TranslatedText } from "@/features/i18n/client";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getPublicSiteSettings();
  return {
    title: `Hội đồng ${brand.subtitle}`,
    description:
      `Danh sách Chủ tịch, các Phó Chủ tịch, thành viên Hội đồng và Hội đồng Cố vấn Khoa học ${brand.subtitle}.`,
  };
}

export default async function CouncilPage() {
  const [page, { brand }] = await Promise.all([requirePublicPage("about"), getPublicSiteSettings()]);
  const data = await publicPageData.about(page.props);
  const councilTitle = page.props.council?.title?.trim();

  return (
    <div className="w-full">
      {/* Banner tiêu đề */}
      <PageHero contentClassName="space-y-4">
        <Link
          href="/about"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary-text hover:underline"
        >
          <HefIcon name="ArrowLeft" size="xs" aria-hidden="true" />
          <span>
            <UiText>Quay lại Trang Giới thiệu</UiText>
          </span>
        </Link>
        <h1 className={pageHeroTitle}>
          <TranslatedText>{councilTitle && councilTitle !== defaultCouncilTitle ? councilTitle : `Hội đồng ${brand.subtitle}`}</TranslatedText>
        </h1>
        <p className={pageHeroDescription}>
          <TranslatedText>
            Cơ quan lãnh đạo học thuật cao nhất của Diễn đàn, chịu trách nhiệm định hướng chiến
            lược, thẩm định các nghiên cứu chuyên sâu và xây dựng chính sách kinh tế di sản.
          </TranslatedText>
        </p>
      </PageHero>

      {/* Nội dung danh sách tương tác */}
      <CouncilDedicatedView
        title={councilTitle}
        roster={data.councilRoster}
      />
    </div>
  );
}
