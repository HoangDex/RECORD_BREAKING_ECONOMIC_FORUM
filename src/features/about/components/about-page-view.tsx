/**
 * COMPONENT TỔNG HỢP GIAO DIỆN TRANG GIỚI THIỆU (ABOUT PAGE VIEW)
 * Tích hợp Banner, Tabs Anchor, Tầm nhìn Sứ mệnh, Hội đồng, Ban Điều hành, Đối tác & Modal chi tiết
 */

"use client";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import type { ReactNode } from "react";
import { AboutBanner } from "./about-banner";
import { VisionMissionSection } from "./vision-mission-section";
import { CouncilSection } from "./council-section";
import { ExecutiveSection } from "./executive-section";
import { PersonDetailDialog } from "./person-detail-dialog";
import { useAbout } from "../hooks/use-about";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import type { AboutPageData } from "../types/about.types";

interface AboutPageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  banner?: UniversalSectionProps;
  vision?: UniversalSectionProps;
  councilTitle?: string;
  initialData: AboutPageData;
  partnerLogos: ReactNode;
}

export function AboutPageView({ initialData, partnerLogos, sections, banner, vision, councilTitle, previewSection }: AboutPageViewProps) {
  const { selectedPerson, isModalOpen, openPersonModal, closePersonModal } = useAbout();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          banner: <AboutBanner lastUpdated={initialData.lastUpdated} content={banner} />,
          vision: <VisionMissionSection data={initialData.visionMission} content={vision} />,
          council: (
            <CouncilSection
              title={councilTitle}
              roster={initialData.councilRoster}
              onOpenPersonModal={openPersonModal}
              showFullViewLink={true}
            />
          ),
          executive: (
            <ExecutiveSection
              roster={initialData.executiveRoster}
              onOpenPersonModal={openPersonModal}
              showFullViewLink={true}
            />
          ),
          partners: partnerLogos,
        }}
      />
      <PersonDetailDialog person={selectedPerson} isOpen={isModalOpen} onClose={closePersonModal} />
    </div>
  );
}
