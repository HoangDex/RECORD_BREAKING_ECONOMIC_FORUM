/**
 * COMPONENT: FORUM HERO (BANNER KỲ DIỄN ĐÀN THEO ĐÚNG WIREFRAME PRD)
 * Thể hiện tên, chủ đề, thời gian, địa điểm, quy mô, bộ chọn năm và cảnh báo xác nhận lịch
 */

"use client";

import Link from "@/components/ui/app-link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { replaceLegacySiteName } from "@/config/site";
import { publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { defaultForumYear } from "../data/forum-event-details";
import { defaultForumNotice, forumHeroActions } from "../data/forum-editor-content";
import type { ForumEdition } from "../types/forum-edition.types";
import { UiText, TranslatedText } from "@/features/i18n/client";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";

interface ForumHeroProps {
  edition: ForumEdition;
  content?: UniversalSectionProps;
}

export function ForumHero({ edition, content }: ForumHeroProps) {
  const isLegacyYear = edition.year === defaultForumYear;
  const notice = isLegacyYear ? content?.note ?? defaultForumNotice : edition.notice ?? "";
  const showNotice = ((isLegacyYear ? content?.noticeVisible : edition.noticeVisible) ?? !edition.isDateConfirmed) && notice.trim();
  const venue = [edition.venueName, edition.showVenueAddress ? edition.venueAddress : "", edition.locality].filter(Boolean).join(" · ");
  const details = content?.stats?.length === 0 && !edition.hasStructuredSchedule && !edition.showVenueAddress
    ? []
    : [edition.datesText, venue, edition.scaleDescription, replaceLegacySiteName(edition.organizer)].filter(Boolean);
  const isConcluded = edition.status === "concluded";
  const [registration, program, documents] = forumHeroActions(content?.actions);
  const registrationUrl = publicLinkSchema.safeParse(registration.href);

  return (
    <PageHero image={content?.imageUrl} video={content?.videoUrl} contentClassName="space-y-5">
      {/* Hàng trên: Huy hiệu kỳ diễn đàn 2026 & Badge trạng thái */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Badge className="bg-hef-jade text-primary-foreground text-xs font-semibold px-3.5 py-1 rounded-full">
          <TranslatedText>{edition.year === defaultForumYear ? content?.badge ?? "Kỳ 2026 • Kế hoạch" : "Kỳ " + edition.year}</TranslatedText>
        </Badge>

        {/* Trạng thái xác nhận lịch của kỳ 2026 */}
        {!edition.isDateConfirmed ? (
          <Badge
            variant="outline"
            className="bg-amber-50/80 border-amber-300 text-amber-800 text-[11px] font-semibold gap-1.5 py-1 px-2.5"
          >
            <span>
              <UiText>Lịch dự kiến (Chờ xác nhận chính thức)</UiText>
            </span>
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="bg-emerald-50 border-emerald-300 text-emerald-800 text-[11px] font-semibold gap-1.5 py-1 px-2.5"
          >
            <span>
              <UiText>Lịch chính thức đã phê duyệt</UiText>
            </span>
          </Badge>
        )}
      </div>

      {/* Tên kỳ Diễn đàn */}
      <h1 className={pageHeroTitle}>
        <TranslatedText>{replaceLegacySiteName(edition.title)}</TranslatedText>
      </h1>

      {/* Chủ đề chính */}
      <p className={pageHeroDescription + " font-serif italic text-muted-foreground"}>
        “<TranslatedText>{edition.theme}</TranslatedText>”
      </p>
      {content?.description && <p className={pageHeroDescription}><TranslatedText>{content.description}</TranslatedText></p>}

      {showNotice && (
        <p className="mx-auto max-w-2xl whitespace-pre-line rounded-xl border border-amber-200 bg-card/90 p-3 text-xs text-amber-900">
          <strong><UiText>Lưu ý:</UiText></strong>{" "}
          <TranslatedText>{notice}</TranslatedText>
        </p>
      )}

      {details.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-2.5 pt-1 text-xs" aria-label="Thông tin kỳ diễn đàn">
          {details.map((detail, index) => (
            <li key={index} className="rounded-xl border border-brand-divider bg-card px-3.5 py-2 font-medium text-foreground shadow-2xs">
              <TranslatedText>{detail}</TranslatedText>
            </li>
          ))}
        </ul>
      )}

      {/* Nút hành động chính (Wireframe Mobile: Full width, Desktop: Inline) */}
      <div className="flex flex-col flex-wrap justify-center gap-3 pt-2 sm:flex-row sm:items-center">
        {!isConcluded ? registration.label && registrationUrl.success && (
          <Link
            href={registrationUrl.data}
            className={cn(
              buttonVariants({ size: "default" }),
              "w-full sm:w-auto bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground gap-2 shadow-sm font-semibold h-11 px-6 justify-center cursor-pointer"
            )}
          >
            <span>
              <TranslatedText>{registration.label}</TranslatedText>
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <a
            href="#ket-qua"
            className={cn(
              buttonVariants({ size: "default" }),
              "w-full sm:w-auto bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground gap-2 shadow-sm font-semibold h-11 px-6 justify-center cursor-pointer"
            )}
          >
            <span>
              <UiText>Xem kết quả kỳ </UiText>
              {edition.year}
            </span>
            <ArrowRight className="w-4 h-4" />
          </a>
        )}

        {[program, documents].map((action, index) => {
          const href = publicLinkSchema.safeParse(action.href);
          return action.label && href.success && (
            <Link
              key={index}
              href={href.data}
              className={cn(
                buttonVariants({ variant: index === 0 ? "outline" : "ghost" }),
                "h-11 w-full justify-center px-5 text-brand-primary-text sm:w-auto"
              )}
            >
              <TranslatedText>{action.label}</TranslatedText>
            </Link>
          );
        })}
      </div>
    </PageHero>
  );
}
