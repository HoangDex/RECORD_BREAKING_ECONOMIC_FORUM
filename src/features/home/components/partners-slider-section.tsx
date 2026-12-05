/**
 * COMPONENT: ĐỐI TÁC ĐỒNG HÀNH & NHÀ TÀI TRỢ TRANG CHỦ
 * Thiết kế 2 Line ngang (Stacked Rows) với bố cục Responsive chống rớt lẻ logo:
 * - Line 1: Ban Tổ Chức & Cơ Quan Chủ Trì (8 đơn vị: 8 trên desktop, 4x2 trên tablet, 2x4 trên mobile)
 * - Line 2: Đơn Vị Tài Trợ & Đồng Hành (5 đơn vị: 1 hàng 5 trên desktop/tablet, 3+2 trên mobile)
 * - Triệt tiêu hoàn toàn tình trạng thừa 1 logo lẻ loi ở dòng dưới
 */

"use client";

import { FadeIn } from "@/components/animations";
import { PartnerLogoCard, type PartnerLogoItem } from "@/components/common/partner-logo-card";
import type { HomePartner } from "../types/home.types";
import { UiText } from "@/features/i18n/client";

interface PartnersSliderSectionProps {
  partners: HomePartner[];
}

const organizerCategories = new Set(["STEERING", "HOSTING", "ORGANIZING", "COMPANION"]);

interface HomeOrganizerLogosProps {
  partners: readonly (PartnerLogoItem & { category: string; isApproved?: boolean })[];
}

export function HomeOrganizerLogos({ partners }: HomeOrganizerLogosProps) {
  const organizers = partners.filter(
    ({ category, isApproved }) => organizerCategories.has(category) && isApproved !== false
  );
  if (organizers.length === 0) return null;

  return (
    <FadeIn direction="up" className="space-y-4 text-center">
      <h3 className="text-xs sm:text-sm font-sans font-bold uppercase tracking-widest text-brand-caption">
        <UiText>Ban Tổ Chức &amp; Cơ Quan Chủ Trì</UiText>
      </h3>

      <div className="flex flex-wrap items-center justify-center gap-y-4 pt-1 sm:gap-y-6">
        {organizers.map((partner) => (
          <div
            key={partner.id}
            className="flex w-1/2 justify-center px-2 sm:w-1/4 sm:px-3 lg:w-1/8"
          >
            <PartnerLogoCard partner={partner} />
          </div>
        ))}
      </div>
    </FadeIn>
  );
}

export function PartnersSliderSection({ partners }: PartnersSliderSectionProps) {
  // 2. Phân nhóm Đơn Vị Tài Trợ & Đồng Hành Chiến Lược - 5 đơn vị
  const sponsorCategories = ["STRATEGIC", "MEDIA"];
  const sponsorPartners = partners.filter((p) => sponsorCategories.includes(p.category));

  return (
    <section className="py-12 sm:py-16 bg-card border-b border-brand-divider/60">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14">
        <HomeOrganizerLogos partners={partners} />

        {/* LINE 2: ĐƠN VỊ TÀI TRỢ & ĐỒNG HÀNH CHIẾN LƯỢC */}
        {sponsorPartners.length > 0 && (
          <FadeIn
            direction="up"
            className="space-y-4 text-center pt-8 border-t border-brand-divider/50"
          >
            <h3 className="text-xs sm:text-sm font-sans font-bold uppercase tracking-widest text-brand-caption">
              <UiText>Đơn Vị Tài Trợ &amp; Đồng Hành</UiText>
            </h3>

            {/* Lưới 5 đơn vị: 1 hàng 5 cột đối xứng trên tablet/desktop (sm:grid-cols-5); trên mobile là 3 + 2 -> Không bao giờ rớt 1 logo lẻ */}
            <div className="grid grid-cols-6 sm:grid-cols-5 items-center justify-items-center gap-4 sm:gap-6 lg:gap-8 max-w-4xl mx-auto pt-1">
              {sponsorPartners.map((partner, idx) => (
                <div
                  key={partner.id}
                  className={`w-full flex justify-center ${
                    idx < 3 ? "col-span-2 sm:col-span-1" : "col-span-3 sm:col-span-1"
                  }`}
                >
                  <PartnerLogoCard partner={partner} />
                </div>
              ))}
            </div>
          </FadeIn>
        )}
      </div>
    </section>
  );
}
