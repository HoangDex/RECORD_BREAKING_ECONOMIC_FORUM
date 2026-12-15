"use client";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import { AwardsHero } from "./awards-hero";
import { AwardsCategoriesSection } from "./awards-categories-section";
import { AwardsCriteriaRulesSection } from "./awards-criteria-rules-section";
import { AwardsProcessSection } from "./awards-process-section";
import { AwardsCouncilSection } from "./awards-council-section";
import { AwardsNomineesSection } from "./awards-nominees-section";
import type { AwardsPageData } from "../types/awards.types";

interface AwardsPageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  heroImage?: string;
  data: AwardsPageData;
}

export function AwardsPageView({ data, sections, previewSection, heroImage }: AwardsPageViewProps) {
  return (
    <div className="space-y-0 pb-16">
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          hero: (
            <AwardsHero
              image={heroImage}
              title={data.title}
              englishTitle={data.englishTitle}
              slogan={data.slogan}
              philosophy={data.philosophy}
              actions={data.heroActions}
            />
          ),
          categories: (
            <AwardsCategoriesSection
              title={data.categoriesTitle}
              description={data.categoriesDescription}
              categories={data.categories}
            />
          ),
          criteria: (
            <AwardsCriteriaRulesSection
              title={data.criteriaTitle}
              description={data.criteriaDescription}
              action={data.criteriaAction}
              criteriaList={data.criteriaList}
            />
          ),
          process: (
            <AwardsProcessSection
              title={data.processTitle}
              description={data.processDescription}
              steps={data.processSteps}
            />
          ),
          council: (
            <AwardsCouncilSection
              title={data.councilTitle}
              description={data.councilDescription}
              judges={data.judges}
            />
          ),
          nominees: data.nominees && <AwardsNomineesSection {...data.nominees} />,
        }}
      />
    </div>
  );
}
