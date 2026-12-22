"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Landmark, Building2, Sparkles, ShieldCheck } from "lucide-react";
import { TranslatedText, useOrganizationName } from "@/features/i18n/client";
import { imagePreviewSource } from "@/features/media/image-preview-source";

export interface PartnerLogoItem {
  id: string;
  name: string;
  shortName?: string;
  subName?: string;
  categoryLabel?: string;
  roleLabel?: string;
  logoUrl: string;
  websiteUrl?: string;
}

export interface PartnerRoleGroupProps {
  role: string;
  partners: PartnerLogoItem[];
  className?: string;
  gridCols?: string;
}

function renderPartnerIcon(name: string, role?: string) {
  const className = "w-4 h-4 text-hef-gold";
  const lower = (name + " " + (role || "")).toLowerCase();
  if (lower.includes("bộ") || lower.includes("unesco") || lower.includes("chỉ đạo")) {
    return <Landmark className={className} aria-hidden />;
  }
  if (lower.includes("tập đoàn") || lower.includes("ngân hàng") || lower.includes("tài trợ")) {
    return <Sparkles className={className} aria-hidden />;
  }
  if (lower.includes("bảo tồn") || lower.includes("di tích") || lower.includes("di sản")) {
    return <ShieldCheck className={className} aria-hidden />;
  }
  return <Building2 className={className} aria-hidden />;
}

interface PartnerLogoCardProps {
  partner: PartnerLogoItem;
  className?: string;
  size?: "default" | "large";
}

/**
 * COMPONENT: PARTNER LOGO CARD (BORDERLESS PURE LOGO - RESPONSIVE FIT)
 * Hiển thị logo thuần túy không viền với tỷ lệ cân đối, tương thích hoàn hảo mọi kích thước màn hình:
 * - Kích thước logo rõ nét (h-9 đến h-15, max-w-[160px])
 * - Tự động co giãn theo tỷ lệ thực, không để khoảng đệm rỗng
 * - Căn giữa tự nhiên, hover phóng to nhẹ mượt mà
 * - Click mở website chính thức của đơn vị
 */
export function PartnerLogoCard({ partner, className = "", size = "default" }: PartnerLogoCardProps) {
  const large = size === "large";
  const cardHeight = large ? "h-[4.5rem] sm:h-20 lg:h-24" : "h-10 sm:h-12 md:h-14 lg:h-16";
  const imageSize = large
    ? "h-14 max-w-full sm:h-16 lg:h-20"
    : "h-9 max-w-[90px] sm:h-11 sm:max-w-[120px] md:h-13 md:max-w-[140px] lg:h-15 lg:max-w-[160px]";

  const name = useOrganizationName(partner.name);
  const shortName = useOrganizationName(partner.shortName ?? partner.name);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string>();
  const logo = imagePreviewSource((partner.logoUrl ?? "").trim());

  const cardContent = (
    <div
      className={`group relative flex items-center justify-center w-full ${cardHeight} transition-transform duration-300 hover:scale-108 cursor-pointer ${className}`}
      title={name}
    >
      {logo && logo !== failedLogoUrl ? (
        <Image
          src={logo}
          alt={name}
          width={large ? 240 : 180}
          height={large ? 96 : 64}
          className={`w-auto object-contain transition-all duration-300 filter group-hover:brightness-105 ${imageSize}`}
          unoptimized={!logo.startsWith("/")}
          onError={() => setFailedLogoUrl(logo)}
        />
      ) : (
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-black/5 hover:bg-black/10 transition-colors">
          {renderPartnerIcon(partner.name, partner.roleLabel || partner.categoryLabel)}
          <span className="text-[10px] sm:text-xs font-bold text-brand-primary-text tracking-tight">
            {shortName || name}
          </span>
        </div>
      )}
    </div>
  );

  if (partner.websiteUrl) {
    return (
      <a
        href={partner.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center p-1 opacity-90 hover:opacity-100 transition-opacity"
        title={name}
        aria-label={`Website ${name}`}
      >
        {cardContent}
      </a>
    );
  }

  return (
    <div className="w-full inline-flex items-center justify-center p-1 opacity-90 hover:opacity-100 transition-opacity">
      {cardContent}
    </div>
  );
}

/**
 * COMPONENT: PARTNER ROLE GROUP
 * Dành cho các trang cần gom nhóm chi tiết (About / Forum):
 * Giữ nguyên tính tương thích ngược cho toàn bộ codebase
 */
export function PartnerRoleGroup({ role, partners, className = "" }: PartnerRoleGroupProps) {
  if (!partners || partners.length === 0) return null;

  return (
    <div className={`space-y-4 text-center ${className}`}>
      <h4 className="text-xs sm:text-sm font-sans font-bold uppercase tracking-widest text-brand-caption">
        <TranslatedText>{role}</TranslatedText>
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 items-center justify-items-center gap-4 sm:gap-6">
        {partners.map((partner) => (
          <PartnerLogoCard key={partner.id} partner={partner} />
        ))}
      </div>
    </div>
  );
}
