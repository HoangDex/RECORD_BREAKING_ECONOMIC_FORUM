/**
 * COMPONENT: FORUM OUTCOMES SECTION (KẾT QUẢ KỲ DIỄN ĐÀN)
 * Hiển thị tuyên bố chung, MOU hợp tác và chỉ số tác động
 */

"use client";

import { Award, FileCheck2, CheckCircle2, TrendingUp, Handshake } from "lucide-react";
import { FadeIn, InteractiveCard } from "@/components/animations";
import type { ForumEdition } from "../types/forum-edition.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface ForumOutcomesSectionProps {
  edition: ForumEdition;
}

export function ForumOutcomesSection({ edition }: ForumOutcomesSectionProps) {
  const isConcluded = edition.status === "concluded";

  return (
    <section
      id="ket-qua"
      className="py-12 sm:py-16 bg-brand-soft border-t border-brand-divider scroll-mt-28"
    >
      <div className="container mx-auto px-4 sm:px-8 max-w-6xl space-y-8">
        <FadeIn direction="up" className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-hef-jade/10 text-brand-primary-text">
            <Award className="w-3.5 h-3.5 text-hef-gold" />
            <span>
              <UiText>Dấu Ấn & Kết Quả • Kỳ </UiText>
              {edition.year}
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
            <UiText>
              {isConcluded ? "Kết Quả & Tuyên Bố Chung Đạt Được" : "Mục Tiêu & Kỳ Vọng Đầu Ra"}
            </UiText>
          </h2>
          <p className="text-sm text-brand-subtle-text max-w-2xl">
            <TranslatedText>
              {isConcluded
                ? "Tổng hợp các dấu ấn thành tựu, tuyên bố chính sách và biên bản ghi nhớ hợp tác đã được thông qua."
                : "Các cam kết định hướng, nghị quyết hành động và tuyên ngôn chung dự kiến công bố tại lễ bế mạc."}
            </TranslatedText>
          </p>
        </FadeIn>

        {/* Khối tóm tắt kết quả chính */}
        {edition.outcomesSummary && (
          <InteractiveCard>
            <div className="p-6 sm:p-8 bg-card rounded-2xl border-2 border-hef-gold/60 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-brand-primary-text">
                <FileCheck2 className="w-5 h-5 text-hef-gold" />
                <h3 className="text-base sm:text-lg font-serif font-bold">
                  <UiText>
                    {isConcluded
                      ? "Tuyên Bố Chung & Cam Kết Hành Động"
                      : "Định Hướng Đầu Ra Nghị Sự"}
                  </UiText>
                </h3>
              </div>
              <p className="text-sm sm:text-base text-foreground leading-relaxed font-serif">
                <TranslatedText>{edition.outcomesSummary}</TranslatedText>
              </p>

              {/* 3 Chỉ số ấn tượng của kỳ diễn đàn */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-brand-divider">
                <div className="p-4 bg-background rounded-xl text-center space-y-1">
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-brand-primary-text">
                    <UiText>{isConcluded ? "12" : "15+"}</UiText>
                  </span>
                  <p className="text-xs text-brand-subtle-text font-medium flex items-center justify-center gap-1">
                    <Handshake className="w-3.5 h-3.5 text-hef-gold" />
                    <span>
                      <UiText>MOU Hợp tác Ký kết</UiText>
                    </span>
                  </p>
                </div>

                <div className="p-4 bg-background rounded-xl text-center space-y-1">
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-brand-primary-text">
                    <TranslatedText>{isConcluded ? "450 Tỷ" : "500+ Tỷ"}</TranslatedText>
                  </span>
                  <p className="text-xs text-brand-subtle-text font-medium flex items-center justify-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-hef-gold" />
                    <span>
                      <UiText>Quy mô Cam kết Đầu tư</UiText>
                    </span>
                  </p>
                </div>

                <div className="p-4 bg-background rounded-xl text-center space-y-1">
                  <span className="text-2xl sm:text-3xl font-serif font-bold text-brand-primary-text">
                    100%
                  </span>
                  <p className="text-xs text-brand-subtle-text font-medium flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-hef-gold" />
                    <span>
                      <UiText>Đại biểu Đồng thuận</UiText>
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </InteractiveCard>
        )}
      </div>
    </section>
  );
}
