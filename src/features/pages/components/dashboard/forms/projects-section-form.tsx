"use client";

import React, { useState } from "react";
import { ImageField } from "@/features/media/components/image-field";
import { Input } from "@/components/ui/input";
import { FolderKanban, MapPin, ChevronDown, ChevronUp } from "lucide-react";

interface ProjectItem {
  id?: string;
  name?: string;
  slug?: string;
  location?: string;
  category?: string;
  description?: string;
  thumbnailUrl?: string;
  annualRevenue?: string;
  jobsCreated?: number;
  conservationShare?: string;
}

interface ProjectsSectionFormProps {
  propsData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

export function ProjectsSectionForm({ propsData, onChange }: ProjectsSectionFormProps) {
  const projects = (Array.isArray(propsData.projects) ? propsData.projects : []) as ProjectItem[];
  const [expandedProj, setExpandedProj] = useState<number | null>(0);

  const updateProject = (index: number, field: keyof ProjectItem, value: string | number) => {
    const updated = [...projects];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    onChange("projects", updated);
  };

  return (
    <div className="space-y-4">
      {/* NHÓM 1: TIÊU ĐỀ & THÔNG ĐIỆP */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-border/60 text-xs font-bold text-brand-primary-text uppercase tracking-wider">
          <FolderKanban className="w-4 h-4 text-hef-gold" />
          <span>Nhóm 1: Tiêu Đề Khối Mô Hình / Dự Án</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">
              Tiêu Đề Khối Mô Hình / Dự Án
            </label>
            <Input
              value={String(propsData.title || "")}
              onChange={(e) => onChange("title", e.target.value)}
              placeholder="Mô Hình & Sáng Kiến Điển Hình"
              className="h-9 text-xs bg-card"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground block mb-1">Đường Dẫn Xem Tất Cả</label>
            <Input
              value={String(propsData.viewAllLink || "/projects")}
              onChange={(e) => onChange("viewAllLink", e.target.value)}
              placeholder="/projects"
              className="h-9 text-xs bg-card"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-foreground block mb-1">Tiêu Đề Phụ (Subtitle)</label>
          <Input
            value={String(propsData.subtitle || "")}
            onChange={(e) => onChange("subtitle", e.target.value)}
            placeholder="Các dự án cân bằng giữa giữ gìn bản sắc và tạo sinh kế cộng đồng"
            className="h-9 text-xs bg-card"
          />
        </div>
      </div>

      {/* NHÓM 2: DANH SÁCH DỰ ÁN TIÊU BIỂU */}
      <div className="bg-brand-soft p-4 rounded-xl border border-border space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-border/60 text-xs font-bold text-primary uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-hef-gold" />
            <span>Nhóm 2: Dự Án Điển Hình Đang Trưng Bày ({projects.length} dự án)</span>
          </div>
        </div>

        <div className="space-y-2">
          {projects.map((proj, idx) => {
            const isExpanded = expandedProj === idx;
            return (
              <div
                key={String(proj.id || idx)}
                className="rounded-xl border border-border bg-card overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedProj(isExpanded ? null : idx)}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-brand-soft transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h5 className="font-bold text-xs text-foreground line-clamp-1">
                        {proj.name || `Dự án ${idx + 1}`}
                      </h5>
                      <p className="text-[10px] text-muted-foreground">
                        {proj.location || ""} • {proj.category || ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {Boolean(proj.annualRevenue) && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {proj.annualRevenue}
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-stone-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-500" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-3 pt-0 border-t border-border/60 space-y-2.5 bg-muted/40">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Tên Dự Án
                        </label>
                        <Input
                          value={String(proj.name || "")}
                          onChange={(e) => updateProject(idx, "name", e.target.value)}
                          placeholder="Tên dự án..."
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Địa Phương / Tỉnh Thành
                        </label>
                        <Input
                          value={String(proj.location || "")}
                          onChange={(e) => updateProject(idx, "location", e.target.value)}
                          placeholder="Hội An, Quảng Nam"
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Phân Loại Mô Hình
                        </label>
                        <Input
                          value={String(proj.category || "")}
                          onChange={(e) => updateProject(idx, "category", e.target.value)}
                          placeholder="Di sản Kiến trúc Đô thị"
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Doanh Thu Hàng Năm
                        </label>
                        <Input
                          value={String(proj.annualRevenue || "")}
                          onChange={(e) => updateProject(idx, "annualRevenue", e.target.value)}
                          placeholder="48,5 tỷ VNĐ"
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Việc Làm Tạo Ra
                        </label>
                        <Input
                          type="number"
                          value={Number(proj.jobsCreated || 0)}
                          onChange={(e) => updateProject(idx, "jobsCreated", Number(e.target.value))}
                          placeholder="320"
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Tỷ Lệ Quỹ Bảo Tồn
                        </label>
                        <Input
                          value={String(proj.conservationShare || "")}
                          onChange={(e) => updateProject(idx, "conservationShare", e.target.value)}
                          placeholder="15% doanh thu vé"
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <ImageField label="Ảnh đại diện" value={String(proj.thumbnailUrl || "")} onChange={(url) => updateProject(idx, "thumbnailUrl", url)} />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-foreground block mb-1">
                          Tên trong đường dẫn trang chi tiết
                        </label>
                        <Input
                          value={String(proj.slug || "")}
                          onChange={(e) => updateProject(idx, "slug", e.target.value)}
                          placeholder="bao-ton-kien-truc-go..."
                          className="h-8 text-xs bg-card"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-foreground block mb-1">
                        Tóm Tắt Mô Hình Hoạt Động
                      </label>
                      <textarea
                        rows={2}
                        value={String(proj.description || "")}
                        onChange={(e) => updateProject(idx, "description", e.target.value)}
                        className="w-full text-xs p-2 rounded-lg border border-border bg-card leading-relaxed"
                        placeholder="Mô hình đối tác công tư kết hợp cộng đồng..."
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
