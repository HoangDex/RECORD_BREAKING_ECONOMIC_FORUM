import { Metadata } from "next";
import Link from "@/components/ui/app-link";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon } from "@/components/icons";
import { siteConfig } from "@/config/site";
import { publicPageData } from "@/features/pages/services/public-page-data.service";
import { CouncilDedicatedView } from "./council-dedicated-view";
import { UiText, TranslatedText } from "@/features/i18n/client";

export const metadata: Metadata = {
  title: `Hội đồng ${siteConfig.vietnameseName}`,
  description:
    `Danh sách Chủ tịch, các Phó Chủ tịch, thành viên Hội đồng và Hội đồng Cố vấn Khoa học ${siteConfig.vietnameseName}.`,
};

export default async function CouncilPage() {
  const data = await publicPageData.about();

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
          <UiText>{`Hội đồng ${siteConfig.vietnameseName}`}</UiText>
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
        president={data.president}
        vicePresidents={data.vicePresidents}
        councilMembers={data.councilMembers}
        scientificAdvisors={data.scientificAdvisors}
      />
    </div>
  );
}
