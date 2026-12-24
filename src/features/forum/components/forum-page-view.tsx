/**
 * COMPONENT: FORUM PAGE VIEW (TRANG KỲ DIỄN ĐÀN THEO ĐÚNG WIREFRAME PRD)
 * Wireframe Desktop & Mobile:
 * - BANNER KỲ DIỄN ĐÀN: Tên + chủ đề + thời gian + CTA
 * - ĐIỀU HƯỚNG STICKY: Tổng quan | Các phiên | Timeline | Diễn giả | Tài liệu | Kết quả
 * - TỔNG QUAN: Giới thiệu chuyên mục & kỳ diễn đàn
 * - CÁC PHIÊN: 04 phiên nghị sự chuyên đề dạng accordion chi tiết
 * - TIMELINE: Trục thời gian theo buổi (sáng/chiều) và theo phòng
 * - DIỄN GIẢ: Lưới chân dung 3-4 cột (desktop) và 2 cột (mobile), click mở hồ sơ
 * - THƯ VIỆN & TÀI LIỆU: Danh sách file tải có loại file, dung lượng
 * - KẾT QUẢ: Kỳ kết thúc ưu tiên kết quả, kỳ sắp diễn ra thể hiện kỳ vọng đầu ra
 */

"use client";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import { replaceLegacySiteName } from "@/config/site";
import { Compass, Calendar, MapPin, Users, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { defaultForumOverview } from "../data/forum-editor-content";
import { ForumHero } from "./forum-hero";
import { ForumOutcomesSection } from "./forum-outcomes-section";
import { ForumSessionsSection } from "./forum-sessions-section";
import { ForumTimelineSection } from "./forum-timeline-section";
import { ForumSpeakersSection } from "./forum-speakers-section";
import { ForumResourcesSection } from "./forum-resources-section";
import type { PagePropsMap } from "@/features/pages/types/page.types";
import { ForumFaqSection } from "./forum-faq-section";
import { FadeIn, InteractiveCard } from "@/components/animations";
import type { ContactFaq } from "@/features/contact/types/contact.types";
import type { ForumEdition } from "../types/forum-edition.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface ForumPageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  edition: ForumEdition;
  partnerLogos: ReactNode;
  content?: PagePropsMap;
  sharedFaqs: ContactFaq[];
  homeSessionIds: string[];
}

export function ForumPageView({ edition, sections, previewSection, partnerLogos, content, sharedFaqs, homeSessionIds }: ForumPageViewProps) {
  const isConcluded = edition.status === "concluded";

  // Cấu trúc Schema.org Event chuẩn SEO (Timezone Asia/Ho_Chi_Minh)
  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: replaceLegacySiteName(edition.title),
    description: edition.theme,
    startDate: edition.startDateIso,
    endDate: edition.endDateIso || undefined,
    eventStatus: edition.isDateConfirmed ? "https://schema.org/EventScheduled" : undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: edition.venueName ? {
      "@type": "Place",
      name: edition.venueName,
      address: {
        "@type": "PostalAddress",
        streetAddress: edition.venueAddress || undefined,
        addressLocality: edition.locality || undefined,
        addressCountry: "VN",
      },
    } : undefined,
    organizer: {
      "@type": "Organization",
      name: replaceLegacySiteName(edition.organizer),
      url: edition.organizerUrl || undefined,
    },
    performer: edition.speakers.map((sp) => ({
      "@type": "Person",
      name: sp.name,
      jobTitle: sp.title,
      worksFor: {
        "@type": "Organization",
        name: sp.organization,
      },
    })),
  };

  return (
    <div className="space-y-0 pb-16">
      {edition.hasStructuredSchedule && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          hero: (
            <>
              <ForumHero edition={edition} content={content?.hero} />
              <section
                id="tong-quan"
                className="py-12 sm:py-16 bg-brand-soft scroll-mt-28 border-b border-brand-divider"
              >
                <div className="container mx-auto px-4 sm:px-8 max-w-6xl space-y-8">
                  <FadeIn direction="up" className="text-center max-w-3xl mx-auto space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hef-jade/10 text-brand-primary-text text-xs font-semibold uppercase tracking-wider">
                      <Compass className="w-3.5 h-3.5 text-hef-gold" />
                      <span>
                        <UiText>Giới Thiệu Chuyên Mục Kỳ Diễn Đàn</UiText>
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
                      <TranslatedText>{content?.hero?.overviewTitle ?? defaultForumOverview.title}</TranslatedText>
                    </h2>
                    <p className="text-sm sm:text-base text-brand-subtle-text leading-relaxed">
                      <TranslatedText>{content?.hero?.overviewDescription ?? defaultForumOverview.description}</TranslatedText>
                    </p>
                  </FadeIn>

                  {/* 4 Thẻ chỉ số tổng quan kỳ diễn đàn */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <InteractiveCard>
                      <div className="p-4 sm:p-5 rounded-2xl bg-card border border-brand-divider shadow-2xs space-y-1.5 text-center">
                        <Calendar className="w-5 h-5 text-hef-gold mx-auto" />
                        <span className="text-[11px] font-mono text-brand-caption uppercase tracking-wider block">
                          <UiText>Thời Gian</UiText>
                        </span>
                        <p className="text-xs sm:text-sm font-serif font-bold text-foreground">
                          <TranslatedText>{edition.datesText}</TranslatedText>
                        </p>
                      </div>
                    </InteractiveCard>

                    <InteractiveCard>
                      <div className="p-4 sm:p-5 rounded-2xl bg-card border border-brand-divider shadow-2xs space-y-1.5 text-center">
                        <MapPin className="w-5 h-5 text-hef-gold mx-auto" />
                        <span className="text-[11px] font-mono text-brand-caption uppercase tracking-wider block">
                          <UiText>Địa Điểm</UiText>
                        </span>
                        <p
                          className="text-xs sm:text-sm font-serif font-bold text-foreground truncate"
                          title={edition.venueName}
                        >
                          <TranslatedText>{edition.venueName}</TranslatedText>
                        </p>
                      </div>
                    </InteractiveCard>

                    <InteractiveCard>
                      <div className="p-4 sm:p-5 rounded-2xl bg-card border border-brand-divider shadow-2xs space-y-1.5 text-center">
                        <Users className="w-5 h-5 text-hef-gold mx-auto" />
                        <span className="text-[11px] font-mono text-brand-caption uppercase tracking-wider block">
                          <UiText>Quy Mô</UiText>
                        </span>
                        <p className="text-xs sm:text-sm font-serif font-bold text-foreground">
                          <TranslatedText>{edition.scaleDescription}</TranslatedText>
                        </p>
                      </div>
                    </InteractiveCard>

                    <InteractiveCard>
                      <div className="p-4 sm:p-5 rounded-2xl bg-card border border-brand-divider shadow-2xs space-y-1.5 text-center">
                        <ShieldCheck className="w-5 h-5 text-hef-gold mx-auto" />
                        <span className="text-[11px] font-mono text-brand-caption uppercase tracking-wider block">
                          <UiText>Nghị Sự</UiText>
                        </span>
                        <p className="text-xs sm:text-sm font-serif font-bold text-foreground">
                          {String(edition.sessions.length).padStart(2, "0")} <UiText>Phiên Chuyên Đề</UiText>
                        </p>
                      </div>
                    </InteractiveCard>
                  </div>
                </div>
              </section>
              {isConcluded && <ForumOutcomesSection edition={edition} />}
            </>
          ),
          sessions: <ForumSessionsSection sessions={edition.sessions} content={content?.sessions} homeSessionIds={homeSessionIds} />,
          timeline: <ForumTimelineSection sessions={edition.sessions} year={edition.year} content={content?.timeline}
            linkToSessions={sections?.find(({ id }) => id === "sessions")?.isVisible !== false} />,
          speakers: (
            <ForumSpeakersSection speakers={edition.speakers} sessions={edition.sessions} content={content?.speakers} />
          ),
          resources: <ForumResourcesSection resources={edition.resources} content={content?.resources} />,
          partners: partnerLogos,
          faq: <ForumFaqSection content={content?.faq} questions={sharedFaqs} />,
        }}
      />
    </div>
  );
}
