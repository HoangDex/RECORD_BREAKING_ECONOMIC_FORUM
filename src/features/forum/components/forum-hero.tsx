/**
 * COMPONENT: FORUM HERO (BANNER KỲ DIỄN ĐÀN THEO ĐÚNG WIREFRAME PRD)
 * Thể hiện tên, chủ đề, thời gian, địa điểm, quy mô, bộ chọn năm và cảnh báo xác nhận lịch
 */

"use client";

import Link from "@/components/ui/app-link";
import {
  Calendar,
  MapPin,
  Users,
  ArrowRight,
  Building,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { replaceLegacySiteName } from "@/config/site";
import type { ForumEdition } from "../types/forum-edition.types";
import { UiText, TranslatedText } from "@/features/i18n/client";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";

interface ForumHeroProps {
  edition: ForumEdition;
  content?: UniversalSectionProps;
}

export function ForumHero({ edition, content }: ForumHeroProps) {
  const isConcluded = edition.status === "concluded";
  const registration = content?.actions ? content.actions[0] : {
    label: "Đăng ký tham dự",
    href: "/contact?loai=tham-du#contact-form",
  };

  return (
    <PageHero contentClassName="space-y-5">
      {/* Hàng trên: Huy hiệu kỳ diễn đàn 2026 & Badge trạng thái */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Badge className="bg-hef-jade text-primary-foreground text-xs font-semibold px-3.5 py-1 rounded-full">
          <TranslatedText>{content?.badge ?? "Kỳ 2026 • Kế hoạch"}</TranslatedText>
        </Badge>

        {/* Trạng thái xác nhận lịch của kỳ 2026 */}
        {!edition.isDateConfirmed ? (
          <Badge
            variant="outline"
            className="bg-amber-50/80 border-amber-300 text-amber-800 text-[11px] font-semibold gap-1.5 py-1 px-2.5"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>
              <UiText>Lịch dự kiến (Chờ xác nhận chính thức)</UiText>
            </span>
          </Badge>
        ) : (
          <Badge
            variant="outline"
            className="bg-emerald-50 border-emerald-300 text-emerald-800 text-[11px] font-semibold gap-1.5 py-1 px-2.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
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

      {/* Cảnh báo ghi chú kế hoạch 18/11/2026 theo đúng PRD */}
      {!edition.isDateConfirmed && (
        <div className="mx-auto flex max-w-2xl items-start gap-2 rounded-xl border border-amber-200 bg-card/90 p-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>
              <UiText>Lưu ý:</UiText>
            </strong>{" "}
            <TranslatedText>
              Mốc ngày 18/11/2026 là kế hoạch công tác được trao đổi gần đây giữa các cơ quan thường
              trực. Ban Tổ Chức sẽ công bố thông cáo chính thức ngay sau khi hoàn tất thủ tục phê
              duyệt hành chính.
            </TranslatedText>
          </span>
        </div>
      )}

      {/* Khối thông số nhanh tinh gọn (Quick Info Pills) */}
      <div className="flex flex-wrap justify-center gap-2.5 pt-1 text-xs">
        <div className="inline-flex items-center gap-2 bg-card px-3.5 py-2 rounded-xl border border-brand-divider shadow-2xs text-foreground font-medium">
          <Calendar className="w-4 h-4 text-hef-gold shrink-0" />
          <span>
            <TranslatedText>{edition.datesText}</TranslatedText>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 bg-card px-3.5 py-2 rounded-xl border border-brand-divider shadow-2xs text-foreground font-medium">
          <MapPin className="w-4 h-4 text-hef-gold shrink-0" />
          <span>
            <TranslatedText>{edition.venueName}</TranslatedText>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 bg-card px-3.5 py-2 rounded-xl border border-brand-divider shadow-2xs text-foreground font-medium">
          <Users className="w-4 h-4 text-hef-gold shrink-0" />
          <span>
            <TranslatedText>{edition.scaleDescription}</TranslatedText>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 bg-card px-3.5 py-2 rounded-xl border border-brand-divider shadow-2xs text-foreground font-medium">
          <Building className="w-4 h-4 text-hef-gold shrink-0" />
          <span>
            <TranslatedText>{edition.organizer}</TranslatedText>
          </span>
        </div>
      </div>

      {/* Nút hành động chính (Wireframe Mobile: Full width, Desktop: Inline) */}
      <div className="flex flex-col flex-wrap justify-center gap-3 pt-2 sm:flex-row sm:items-center">
        {!isConcluded ? registration && (
          <Link
            href={registration.href}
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

        <a
          href="#timeline"
          className={cn(
            buttonVariants({ size: "default", variant: "outline" }),
            "w-full sm:w-auto border-input bg-card text-brand-primary-text hover:bg-muted hover:text-brand-primary-text font-semibold h-11 px-5 justify-center cursor-pointer"
          )}
        >
          <UiText>Xem chương trình</UiText>
        </a>

        <a
          href="#tai-lieu"
          className={cn(
            buttonVariants({ size: "default", variant: "ghost" }),
            "w-full sm:w-auto text-brand-primary-text hover:bg-muted hover:text-brand-primary-text font-medium h-11 px-4 justify-center cursor-pointer"
          )}
        >
          <UiText>Tải tài liệu</UiText>
        </a>
      </div>
    </PageHero>
  );
}
