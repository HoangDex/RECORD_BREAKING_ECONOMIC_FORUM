/**
 * COMPONENT: BANNER CHO TRANG GIỚI THIỆU
 * Đáp ứng Wireframe Desktop & Mobile với nhận diện thương hiệu HEF
 */

"use client";

import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { BrandLogo, HefIcon } from "@/components/icons";
import { replaceLegacySiteName, siteConfig } from "@/config/site";
import type { AboutTab } from "../hooks/use-about";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface AboutBannerProps {
  activeTab?: AboutTab;
  onSelectTab?: (tab: AboutTab) => void;
  lastUpdated?: string;
  content?: { badge?: string; title?: string; description?: string };
}

export function AboutBanner({ lastUpdated, content }: AboutBannerProps) {
  return (
    <PageHero contentClassName="space-y-4">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-accent-light/20 border border-brand-accent-light/40 text-brand-accent-light text-xs font-semibold mb-4 backdrop-blur-xs">
        <HefIcon name="ShieldCheck" size="xs" />
        <span>
          <TranslatedText>
            {content?.badge ? replaceLegacySiteName(content.badge) : `ĐỀ ÁN ${siteConfig.vietnameseName.toUpperCase()} • MỤC 06`}
          </TranslatedText>
        </span>
      </div>

      <h1 className={pageHeroTitle}>
        <TranslatedText>{content?.title ? replaceLegacySiteName(content.title) : "GIỚI THIỆU – VỀ DIỄN ĐÀN"}</TranslatedText>
      </h1>

      <p className={pageHeroDescription}>
        <TranslatedText>
          {content?.description ||
            `Nền tảng kết nối liên ngành nhằm nghiên cứu, nhận diện và phát huy các giá trị di sản
          trong phát triển kinh tế, văn hóa và xã hội; lấy di sản làm nguồn lực sáng tạo và cộng
          đồng làm chủ thể phát triển.`}
        </TranslatedText>
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-white/70">
        <span className="flex items-center gap-1.5">
          <BrandLogo size="sm" showSubtitle={false} className="scale-75" />
          <span>
            <UiText>Cơ cấu tổ chức chính thức</UiText>
          </span>
        </span>
        <span>•</span>
        <span>
          <UiText>Áp dụng từ 03/11/2026</UiText>
        </span>
        {lastUpdated && (
          <>
            <span>•</span>
            <span>
              <UiText>Ngày cập nhật: </UiText>
              {lastUpdated}
            </span>
          </>
        )}
      </div>
    </PageHero>
  );
}
