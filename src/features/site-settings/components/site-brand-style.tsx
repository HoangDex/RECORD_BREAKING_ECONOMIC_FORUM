"use client";

import type { ReactNode } from "react";
import { SiteCustomFont } from "./site-custom-font";
import { BrandLogo } from "@/components/icons/brand-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  defaultSiteAppearance,
  hexColorPattern,
  siteFontKeys,
  siteFonts,
} from "../data/site-appearance";
import { colorContrast, getSiteAppearanceStyle } from "../data/site-appearance-style";
import { brandLogoUrlSchema } from "../schemas/site-settings.schema";
import type { SiteAppearance, SiteSettings } from "../types/site-settings.types";

const colorFields = [
  { key: "primaryColor", label: "Màu chủ đạo", hint: "Nút chính, liên kết và tiêu đề" },
  { key: "accentColor", label: "Màu điểm nhấn", hint: "Biểu tượng, nút phụ và chi tiết trang trí" },
  { key: "backgroundColor", label: "Nền trang", hint: "Nền chung của website" },
  { key: "surfaceColor", label: "Nền thẻ", hint: "Thẻ bài viết, biểu mẫu và hộp chi tiết" },
  { key: "textColor", label: "Màu chữ", hint: "Nội dung và mô tả trên trang" },
] as const;

const fontFields = [
  { key: "headingFont", label: "Kiểu chữ tiêu đề" },
  { key: "bodyFont", label: "Kiểu chữ nội dung" },
] as const;

export function SiteBrandStyle({
  appearance,
  brand,
  children,
  onChange,
}: {
  appearance: SiteAppearance;
  brand: SiteSettings["brand"];
  children: ReactNode;
  onChange: (patch: Partial<SiteAppearance>) => void;
}) {
  const textColors = [appearance.textColor, appearance.backgroundColor, appearance.surfaceColor];
  const lowContrast =
    textColors.every((color) => hexColorPattern.test(color)) &&
    [appearance.backgroundColor, appearance.surfaceColor].some(
      (color) => colorContrast(appearance.textColor, color) < 4.5
    );
  const previewLogo = brandLogoUrlSchema.safeParse(brand.logoUrl);
  const previewIcon = brandLogoUrlSchema.safeParse(brand.iconUrl);
  const previewBrand = { ...brand, logoUrl: previewLogo.success ? previewLogo.data : "", iconUrl: previewIcon.success ? previewIcon.data : "" };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        {children}
        <section className="space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-brand-primary-text">Màu sắc và kiểu chữ</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onChange(defaultSiteAppearance)}
            >
              Dùng kiểu mặc định
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {colorFields.map(({ key, label, hint }) => (
              <div key={key} className="min-w-0 rounded-lg border border-border p-3">
                <p className="font-medium">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={label}
                    value={
                      hexColorPattern.test(appearance[key])
                        ? appearance[key]
                        : defaultSiteAppearance[key]
                    }
                    onChange={(event) => onChange({ [key]: event.target.value })}
                    className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1 focus-visible:outline-2 focus-visible:outline-ring"
                  />
                  <Input
                    aria-label={`Mã màu · ${label}`}
                    value={appearance[key]}
                    onChange={(event) => onChange({ [key]: event.target.value })}
                    required
                    maxLength={7}
                    pattern="#[0-9a-fA-F]{6}"
                    spellCheck={false}
                    className="min-w-0 font-mono"
                  />
                </div>
              </div>
            ))}
          </div>
          {lowContrast && (
            <p
              role="status"
              className="rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground"
            >
              Màu chữ và màu nền đang khá gần nhau. Chọn màu khác để dễ đọc hơn.
            </p>
          )}
          <label className="block space-y-1.5 font-medium">
            <span>Đường dẫn tệp font WOFF2</span>
            <Input value={appearance.customFontUrl} placeholder="https://…/brand.woff2" onChange={(event) => onChange({ customFontUrl: event.target.value })} />
          </label>
          <p className="text-xs text-muted-foreground">Chọn Font thương hiệu cho tiêu đề hoặc nội dung. Máy chủ tệp font phải cho phép website tải font.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {fontFields.map(({ key, label }) => (
              <label key={key} className="block space-y-1.5 font-medium">
                <span>{label}</span>
                <select
                  value={appearance[key]}
                  onChange={(event) =>
                    onChange({ [key]: event.target.value as SiteAppearance[typeof key] })
                  }
                  className="h-10 w-full rounded-lg border border-input bg-card px-2"
                >
                  {siteFontKeys.map((value) => (
                    <option key={value} value={value}>
                      {siteFonts[value].label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside aria-label="Xem trước nhận diện" className="min-w-0 space-y-2 xl:sticky xl:top-3">
        <h2 className="text-sm font-semibold">Xem trước nhận diện</h2>
        <div
          style={getSiteAppearanceStyle(appearance, true)}
          className="preview-viewport-isolated overflow-hidden rounded-xl border border-border bg-background font-sans text-foreground"
        >
          <SiteCustomFont appearance={appearance} preview />
          <div className="border-b border-border bg-card px-4 py-3">
            <BrandLogo
              brand={previewBrand}
              size="sm"
            />
          </div>
          <div className="space-y-4 px-4 py-5">
            <div className="space-y-2 rounded-lg border border-border bg-card p-4">
              <h3 className="font-serif text-xl font-bold text-brand-primary-text">
                Tin tức và hoạt động
              </h3>
              <p className="text-sm leading-relaxed">
                {brand.slogan || `Cập nhật hoạt động của ${brand.subtitle}.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className={buttonVariants({ size: "sm" })}>Xem bài viết</span>
              <span className={buttonVariants({ size: "sm", variant: "secondary" })}>
                Khám phá dự án
              </span>
            </div>
          </div>
          <div className="grid gap-3 border-t border-border bg-card px-4 py-3 sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-2">
              <BrandLogo variant="icon-only" size="sm" brand={previewBrand} />
              <span className="min-w-0 text-sm font-semibold text-primary">Quản trị {brand.shortName}</span>
            </div>
            <div className="min-w-0 rounded-lg border border-border bg-background p-2 text-center">
              <BrandLogo size="sm" brand={previewBrand} />
              <p className="mt-1 text-xs font-medium">Đăng nhập CMS {brand.shortName}</p>
            </div>
          </div>
          <div className="border-t border-border bg-brand-footer px-4 py-3 text-sm">
            {brand.subtitle}
          </div>
        </div>
      </aside>
    </div>
  );
}
