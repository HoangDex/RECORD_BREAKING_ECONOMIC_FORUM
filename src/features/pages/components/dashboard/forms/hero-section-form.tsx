"use client";

import React from "react";
import { ImageField } from "@/features/media/components/image-field";
import { Input } from "@/components/ui/input";
import {
  Sparkles,
  Link as LinkIcon,
  Image as ImageIcon,
  Video,
  BarChart3,
  MapPin,
  Tag,
} from "lucide-react";

interface HeroSectionFormProps {
  propsData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

interface MetricItem {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
}

export function HeroSectionForm({ propsData, onChange }: HeroSectionFormProps) {
  const primaryCta = (propsData.primaryCta as { label?: string; href?: string }) || {};
  const secondaryCta = (propsData.secondaryCta as { label?: string; href?: string }) || {};

  const metrics: MetricItem[] = Array.isArray(propsData.metrics) && propsData.metrics.length > 0
    ? (propsData.metrics as MetricItem[])
    : [
        { value: 500, suffix: "+", label: "Đại biểu dự kiến" },
        { value: 4, prefix: "0", label: "Phiên chuyên đề" },
        { value: 30, suffix: "+", label: "Mô hình di sản" },
      ];

  const handleMetricChange = (index: number, field: keyof MetricItem, val: string | number) => {
    const updated = [...metrics];
    updated[index] = { ...updated[index], [field]: val };
    onChange("metrics", updated);
  };

  return (
    <div className="space-y-4">
      {/* NHÓM 1: TIÊU ĐỀ & HUY HIỆU ĐẦU TRANG */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-primary uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-hef-gold" />
          <span>Tên và lời giới thiệu đầu trang</span>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground block mb-1">
            Dòng chữ nhỏ phía trên tiêu đề
          </label>
          <Input
            value={String(propsData.badgeText || "")}
            onChange={(e) => onChange("badgeText", e.target.value)}
            placeholder="NỀN TẢNG ĐỐI THOẠI & KẾT NỐI QUỐC GIA"
            className="h-9 text-xs bg-card"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Tiêu Đề Tiếng Anh (English Title)
            </label>
            <Input
              value={String(propsData.title || "")}
              onChange={(e) => onChange("title", e.target.value)}
              placeholder="HERITAGE ECONOMY FORUM"
              className="h-9 text-xs bg-card"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Tiêu Đề Tiếng Việt (Vietnamese Title)
            </label>
            <Input
              value={String(propsData.vietnameseTitle || "")}
              onChange={(e) => onChange("vietnameseTitle", e.target.value)}
              placeholder="DIỄN ĐÀN KINH TẾ DI SẢN"
              className="h-9 text-xs bg-card"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground block mb-1">
            Khẩu Hiệu / Slogan Chiến Lược
          </label>
          <Input
            value={String(propsData.slogan || "")}
            onChange={(e) => onChange("slogan", e.target.value)}
            placeholder="Di sản kiến tạo giá trị – Phát triển hướng tương lai"
            className="h-9 text-xs bg-card"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-foreground block mb-1">
            Đoạn mô tả
          </label>
          <textarea
            rows={3}
            value={String(propsData.description || "")}
            onChange={(e) => onChange("description", e.target.value)}
            className="w-full text-xs p-2.5 rounded-xl border border-border bg-card focus:outline-hidden focus:ring-2 focus:ring-accent"
            placeholder="Diễn đàn kết nối tri thức, nguồn lực và sáng kiến..."
          />
        </div>
      </div>

      {/* NHÓM 2: VIDEO NỀN DI SẢN CHUYỂN ĐỘNG */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-brand-primary-text uppercase tracking-wider">
          <Video className="w-4 h-4 text-hef-gold" />
          <span>Nhóm 2: Video Nền Di Sản Chạy Tự Động (Video Background)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Đường dẫn video nền
            </label>
            <Input
              value={String(propsData.videoUrl || "")}
              onChange={(e) => onChange("videoUrl", e.target.value)}
              placeholder="Dán đường dẫn video nền"
              className="h-9 text-xs bg-card"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Tên Hiển Thị Trên Nút Điều Khiển Video
            </label>
            <Input
              value={String(propsData.videoTitle || "")}
              onChange={(e) => onChange("videoTitle", e.target.value)}
              placeholder="Video nền: Non nước Di sản"
              className="h-9 text-xs bg-card"
            />
          </div>
        </div>
      </div>

      {/* NHÓM 3: HÌNH ẢNH POSTER & THẺ ĐỊA ĐIỂM NỔI BẬT */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-primary uppercase tracking-wider">
          <ImageIcon className="w-4 h-4 text-hef-gold" />
          <span>Nhóm 3: Ảnh Lớn & Thẻ Thông Tin Nổi Bật Dưới Ảnh</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <ImageField label="Ảnh nền" value={String(propsData.imageUrl || "")} onChange={(url) => onChange("imageUrl", url)} />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Mô Tả Ảnh (Image Alt cho SEO)
            </label>
            <Input
              value={String(propsData.imageAlt || "")}
              onChange={(e) => onChange("imageAlt", e.target.value)}
              placeholder="Quần thể di sản văn hóa Việt Nam..."
              className="h-9 text-xs bg-card"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="text-xs font-bold text-foreground block mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand-primary-text" />
              <span>Địa Điểm Chính Thức (Thẻ Dưới Ảnh)</span>
            </label>
            <Input
              value={String(propsData.locationBadge || "")}
              onChange={(e) => onChange("locationBadge", e.target.value)}
              placeholder="Hoàng thành Thăng Long, Hà Nội"
              className="h-9 text-xs bg-card"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground block mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-hef-gold" />
              <span>Huy Hiệu Kỳ Tổ Chức (Thẻ Dưới Ảnh)</span>
            </label>
            <Input
              value={String(propsData.editionBadge || "")}
              onChange={(e) => onChange("editionBadge", e.target.value)}
              placeholder="Kỳ 2026"
              className="h-9 text-xs bg-card"
            />
          </div>
        </div>
      </div>

      {/* NHÓM 4: 03 CHỈ SỐ THỐNG KÊ NHANH (MICRO METRICS COUNTERS) */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-brand-primary-text uppercase tracking-wider">
          <BarChart3 className="w-4 h-4 text-hef-gold" />
          <span>Nhóm 4: 03 Chỉ Số Thống Kê Nhanh (Counters)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Chỉ số 1 */}
          <div className="p-3 bg-card rounded-lg border border-border/60 space-y-2">
            <span className="text-xs font-bold text-brand-primary-text block">Chỉ Số 1</span>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Số lượng</label>
                <Input
                  type="number"
                  value={metrics[0]?.value || 500}
                  onChange={(e) => handleMetricChange(0, "value", Number(e.target.value))}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Hậu tố (Suffix)</label>
                <Input
                  value={metrics[0]?.suffix || "+"}
                  onChange={(e) => handleMetricChange(0, "suffix", e.target.value)}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-0.5">Nhãn hiển thị</label>
              <Input
                value={metrics[0]?.label || "Đại biểu dự kiến"}
                onChange={(e) => handleMetricChange(0, "label", e.target.value)}
                className="h-8 text-xs bg-brand-soft"
              />
            </div>
          </div>

          {/* Chỉ số 2 */}
          <div className="p-3 bg-card rounded-lg border border-border/60 space-y-2">
            <span className="text-xs font-bold text-brand-primary-text block">Chỉ Số 2</span>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Số lượng</label>
                <Input
                  type="number"
                  value={metrics[1]?.value || 4}
                  onChange={(e) => handleMetricChange(1, "value", Number(e.target.value))}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Tiền tố (Prefix)</label>
                <Input
                  value={metrics[1]?.prefix || "0"}
                  onChange={(e) => handleMetricChange(1, "prefix", e.target.value)}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-0.5">Nhãn hiển thị</label>
              <Input
                value={metrics[1]?.label || "Phiên chuyên đề"}
                onChange={(e) => handleMetricChange(1, "label", e.target.value)}
                className="h-8 text-xs bg-brand-soft"
              />
            </div>
          </div>

          {/* Chỉ số 3 */}
          <div className="p-3 bg-card rounded-lg border border-border/60 space-y-2">
            <span className="text-xs font-bold text-brand-primary-text block">Chỉ Số 3</span>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Số lượng</label>
                <Input
                  type="number"
                  value={metrics[2]?.value || 30}
                  onChange={(e) => handleMetricChange(2, "value", Number(e.target.value))}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground block mb-0.5">Hậu tố (Suffix)</label>
                <Input
                  value={metrics[2]?.suffix || "+"}
                  onChange={(e) => handleMetricChange(2, "suffix", e.target.value)}
                  className="h-8 text-xs bg-brand-soft"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-0.5">Nhãn hiển thị</label>
              <Input
                value={metrics[2]?.label || "Mô hình di sản"}
                onChange={(e) => handleMetricChange(2, "label", e.target.value)}
                className="h-8 text-xs bg-brand-soft"
              />
            </div>
          </div>
        </div>
      </div>

      {/* NHÓM 5: NÚT KÊU GỌI HÀNH ĐỘNG (CTA) */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-primary uppercase tracking-wider">
          <LinkIcon className="w-4 h-4 text-hef-gold" />
          <span>Các nút đầu trang</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-card rounded-lg border border-border/60 space-y-2">
            <span className="text-xs font-bold text-primary block">
              Nút chính
            </span>
            <Input
              value={String(primaryCta.label || "")}
              onChange={(e) => onChange("primaryCta", { ...primaryCta, label: e.target.value })}
              placeholder="Nhãn: Khám phá diễn đàn"
              className="h-8 text-xs bg-brand-soft"
            />
            <Input
              value={String(primaryCta.href || "")}
              onChange={(e) => onChange("primaryCta", { ...primaryCta, href: e.target.value })}
              placeholder="Đường dẫn: /forum"
              className="h-8 text-xs bg-brand-soft"
            />
          </div>

          <div className="p-3 bg-card rounded-lg border border-border/60 space-y-2">
            <span className="text-xs font-bold text-brand-primary-text block">
              Nút phụ
            </span>
            <Input
              value={String(secondaryCta.label || "")}
              onChange={(e) => onChange("secondaryCta", { ...secondaryCta, label: e.target.value })}
              placeholder="Nhãn: Đăng ký tham dự"
              className="h-8 text-xs bg-brand-soft"
            />
            <Input
              value={String(secondaryCta.href || "")}
              onChange={(e) => onChange("secondaryCta", { ...secondaryCta, href: e.target.value })}
              placeholder="Đường dẫn: /contact"
              className="h-8 text-xs bg-brand-soft"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
