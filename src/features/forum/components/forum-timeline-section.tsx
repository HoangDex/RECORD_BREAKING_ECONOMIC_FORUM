/**
 * COMPONENT: FORUM TIMELINE SECTION (LỊCH TRÌNH NGHỊ SỰ TINH GỌN)
 * Bố cục trực quan, dễ quét mắt (scannable), loại bỏ nhãn chữ dư thừa
 */

import { Clock, MapPin, CalendarDays, User, Sparkles } from "lucide-react";
import type { ForumTimelineSlot } from "../types/forum-edition.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import { UiText, TranslatedText, ContributorName } from "@/features/i18n/client";

interface ForumTimelineSectionProps {
  timeline: ForumTimelineSlot[];
  content?: UniversalSectionProps;
}

export function ForumTimelineSection({ timeline, content }: ForumTimelineSectionProps) {
  const morningSlots = timeline.filter((s) => s.period === "morning");
  const afternoonSlots = timeline.filter((s) => s.period === "afternoon");

  return (
    <section
      id="timeline"
      className="py-12 sm:py-16 bg-brand-soft border-y border-brand-divider scroll-mt-28"
    >
      <div className="container mx-auto px-4 sm:px-8 max-w-6xl space-y-8">
        {/* Tiêu đề ngắn gọn */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-hef-gold/15 text-brand-primary-text">
            <Sparkles className="w-3.5 h-3.5 text-hef-gold" />
            <span>
              <TranslatedText>{content?.badge ?? "Khung Giờ Hoạt Động"}</TranslatedText>
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
            <TranslatedText>{content?.title ?? "Lịch Trình Chi Tiết"}</TranslatedText>
          </h2>
          <p className="text-sm text-brand-subtle-text max-w-2xl">
            <TranslatedText>
              {content?.subtitle ?? "Các mốc thời gian làm việc chính thức trong ngày 18/11/2026."}
            </TranslatedText>
          </p>
        </div>

        {/* Khung 2 cột Sáng & Chiều - Dạng Timeline gọn gàng */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Buổi sáng */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2.5 border-b-2 border-hef-jade text-brand-primary-text font-bold text-base font-serif">
              <CalendarDays className="w-4 h-4 text-brand-primary-text" />
              <span>
                <UiText>Phiên Buổi Sáng (08:00 – 12:00)</UiText>
              </span>
            </div>

            <div className="relative pl-5 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-brand-divider">
              {morningSlots.map((slot) => (
                <div key={slot.id} className="relative group">
                  <div className="absolute -left-[19px] top-3.5 w-2.5 h-2.5 rounded-full bg-hef-jade ring-4 ring-brand-soft" />
                  <div className="bg-card p-3.5 rounded-xl border border-brand-divider hover:border-hef-gold shadow-2xs space-y-1.5 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary-text">
                        <Clock className="w-3 h-3 text-hef-gold" />
                        {slot.time}
                      </span>
                      {slot.room && <span className="inline-flex items-center gap-1 text-[11px] text-brand-subtle-text bg-background px-2 py-0.5 rounded">
                        <MapPin className="w-3 h-3 text-hef-gold" />
                        <TranslatedText>{slot.room}</TranslatedText>
                      </span>}
                    </div>

                    <h3 className="font-serif font-bold text-foreground text-sm leading-snug">
                      <TranslatedText>{slot.title}</TranslatedText>
                    </h3>

                    {slot.dayLabel && <p className="text-xs text-brand-subtle-text"><TranslatedText>{slot.dayLabel}</TranslatedText></p>}
                    {slot.speakerOrChair && <div className="flex items-center gap-1.5 text-xs text-brand-subtle-text">
                      <User className="w-3 h-3 text-hef-gold shrink-0" />
                      <span className="font-medium text-foreground truncate">
                        <ContributorName>{slot.speakerOrChair}</ContributorName>
                      </span>
                    </div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Buổi chiều */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-2.5 border-b-2 border-hef-gold text-brand-primary-text font-bold text-base font-serif">
              <CalendarDays className="w-4 h-4 text-hef-gold" />
              <span>
                <UiText>Phiên Buổi Chiều (13:30 – 17:30)</UiText>
              </span>
            </div>

            <div className="relative pl-5 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-brand-divider">
              {afternoonSlots.map((slot) => (
                <div key={slot.id} className="relative group">
                  <div className="absolute -left-[19px] top-3.5 w-2.5 h-2.5 rounded-full bg-hef-gold ring-4 ring-brand-soft" />
                  <div className="bg-card p-3.5 rounded-xl border border-brand-divider hover:border-hef-gold shadow-2xs space-y-1.5 transition-colors">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary-text">
                        <Clock className="w-3 h-3 text-hef-gold" />
                        {slot.time}
                      </span>
                      {slot.room && <span className="inline-flex items-center gap-1 text-[11px] text-brand-subtle-text bg-background px-2 py-0.5 rounded">
                        <MapPin className="w-3 h-3 text-hef-gold" />
                        <TranslatedText>{slot.room}</TranslatedText>
                      </span>}
                    </div>

                    <h3 className="font-serif font-bold text-foreground text-sm leading-snug">
                      <TranslatedText>{slot.title}</TranslatedText>
                    </h3>

                    {slot.dayLabel && <p className="text-xs text-brand-subtle-text"><TranslatedText>{slot.dayLabel}</TranslatedText></p>}
                    {slot.speakerOrChair && <div className="flex items-center gap-1.5 text-xs text-brand-subtle-text">
                      <User className="w-3 h-3 text-hef-gold shrink-0" />
                      <span className="font-medium text-foreground truncate">
                        <ContributorName>{slot.speakerOrChair}</ContributorName>
                      </span>
                    </div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
