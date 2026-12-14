import { Metadata } from "next";
import Link from "@/components/ui/app-link";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon } from "@/components/icons";
import { siteConfig } from "@/config/site";
import { publicPageData } from "@/features/pages/services/public-page-data.service";
import { ExecutiveDedicatedView } from "./executive-dedicated-view";
import { UiText, TranslatedText } from "@/features/i18n/client";

export const metadata: Metadata = {
  title: `Ban Điều hành ${siteConfig.vietnameseName}`,
  description:
    "Cơ cấu tổ chức Ban Điều hành, Trưởng ban, các Phó Trưởng ban và 6 nhóm chuyên trách phụ trách triển khai các chương trình Diễn đàn.",
};

export default async function ExecutivePage() {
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
          <UiText>{`Ban Điều hành ${siteConfig.vietnameseName}`}</UiText>
        </h1>
        <p className={pageHeroDescription}>
          <TranslatedText>
            Bộ máy chuyên trách điều phối, triển khai các hoạt động nghiên cứu, vận hành sự kiện,
            truyền thông và xúc tiến các dự án kinh tế di sản.
          </TranslatedText>
        </p>
      </PageHero>

      {/* Nội dung danh sách tương tác */}
      <ExecutiveDedicatedView
        head={data.executiveHead}
        advisor={data.executiveAdvisor}
        deputies={data.executiveDeputies}
        departments={data.executiveDepartments}
      />
    </div>
  );
}
