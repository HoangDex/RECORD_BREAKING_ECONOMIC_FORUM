/**
 * COMPONENT TỔNG HỢP GIAO DIỆN TRANG CHỦ (HOME PAGE VIEW)
 * Tích hợp toàn diện các khối: Hero 2 cột, 05 Trụ cột, Sự kiện nổi bật, Giải thưởng & Dự án, Tin tức, Đối tác, 3 Tuyến chuyển đổi
 */

"use client";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import type { ReactNode } from "react";
import { HomeHero } from "./home-hero";
import { IntroPillarsSection } from "./intro-pillars-section";
import { EventHighlightSection } from "./event-highlight-section";
import { AwardsShowcaseSection } from "./awards-showcase-section";
import { FeaturedProjectsSection } from "./featured-projects-section";
import { NewsFeedSection } from "./news-feed-section";
import { ConversionCtaSection } from "./conversion-cta-section";
import type { AwardCategory } from "@/features/awards";
import type { HomePageData } from "../types/home.types";

interface HomePageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  initialData: HomePageData;
  awardCategories: AwardCategory[];
  partnerLogos: ReactNode;
}

export function HomePageView({ initialData, awardCategories, sections, previewSection, partnerLogos }: HomePageViewProps) {
  return (
    <div className="w-full flex flex-col">
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          hero: <HomeHero hero={initialData.hero} />,
          pillars: (
            <IntroPillarsSection intro={initialData.quickIntro} pillars={initialData.pillars} />
          ),
          event: <EventHighlightSection event={initialData.activeEvent} />,
          showcase: (
            <>
              <section
                id="giai-thuong-noi-bat"
                className="border-b border-border bg-muted/40 py-14 sm:py-20"
              >
                <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1920px] 2xl:px-24">
                  <AwardsShowcaseSection award={initialData.award} categories={awardCategories} />
                </div>
              </section>
              <section
                id="du-an-noi-bat"
                className="border-b border-border bg-background py-14 sm:py-20"
              >
                <div className="mx-auto w-full max-w-[1840px] px-4 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1920px] 2xl:px-24">
                  <FeaturedProjectsSection projects={initialData.featuredProjects} actionIcon={initialData.projectsIcon} />
                </div>
              </section>
            </>
          ),
          news: (
            <NewsFeedSection
              featuredNews={initialData.featuredNews}
              latestNews={initialData.latestNews}
              actionIcon={initialData.newsIcon}
            />
          ),
          partners: partnerLogos,
          cta: <ConversionCtaSection cta={initialData.conversionCta} />,
        }}
      />
    </div>
  );
}
