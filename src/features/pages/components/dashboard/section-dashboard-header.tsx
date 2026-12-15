"use client";

import React from "react";
import {
  Save,
  Sliders,
  Code,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { PageSection } from "../../types/page.types";
import { getSectionMeta } from "./section-meta";

interface SectionDashboardHeaderProps {
  section: PageSection;
  index: number;
  totalSections: number;
  editorMode: "visual" | "json";
  onSetEditorMode: (mode: "visual" | "json") => void;
  showPreview?: boolean;
  onTogglePreview?: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onToggleVisibility: () => void;
  onDelete: () => void;
  onSave: () => void;
  isPending: boolean;
}

export function SectionDashboardHeader({
  section,
  index,
  totalSections,
  editorMode,
  onSetEditorMode,
  showPreview = true,
  onTogglePreview,
  onMoveUp,
  onMoveDown,
  onToggleVisibility,
  onDelete,
  onSave,
  isPending,
}: SectionDashboardHeaderProps) {
  const meta = getSectionMeta(section.type, section.title);
  const ActiveIcon = meta.icon;

  return (
    <div className="sticky top-2 z-20 bg-card/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-border shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Thông tin khối hiện tại */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-muted border border-accent/40 flex items-center justify-center text-primary shrink-0">
          <ActiveIcon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-mono font-bold text-hef-gold">Khối #{index + 1}</span>
            <Badge className="bg-primary text-primary-foreground text-xs font-mono">{section.type}</Badge>
            {section.isVisible ? (
              <Badge className="bg-emerald-600 text-white text-xs">Đang hiển thị</Badge>
            ) : (
              <Badge variant="outline" className="text-xs border-stone-400 text-stone-600">
                Đã ẩn
              </Badge>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-serif font-bold text-foreground truncate mt-0.5">
            {section.title || meta.label}
          </h2>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="flex items-center gap-2 flex-wrap shrink-0">
        {/* Chuyển tab Visual / JSON */}
        <div className="flex items-center bg-muted p-1 rounded-xl border border-border text-sm">
          <button
            type="button"
            onClick={() => onSetEditorMode("visual")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              editorMode === "visual"
                ? "bg-card text-primary shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trực Quan</span>
          </button>
          <button
            type="button"
            onClick={() => onSetEditorMode("json")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              editorMode === "json"
                ? "bg-card text-primary shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
        </div>

        {/* Nút Bật/Tắt Live Preview */}
        {onTogglePreview && (
          <Button
            size="sm"
            variant="outline"
            onClick={onTogglePreview}
            className={`h-9 text-sm font-semibold rounded-xl cursor-pointer ${
              showPreview
                ? "border-accent text-brand-primary-text bg-muted"
                : "border-stone-300 text-stone-600 bg-card"
            }`}
            title={showPreview ? "Thu gọn màn hình xem trước" : "Mở màn hình xem trước"}
          >
            <Eye className="w-4 h-4 mr-1.5 text-hef-gold" />
            <span className="hidden sm:inline">{showPreview ? "Ẩn Xem Trước" : "Xem Trước"}</span>
          </Button>
        )}

        {/* Nút Bật/Ẩn */}
        <Button
          size="sm"
          variant="outline"
          onClick={onToggleVisibility}
          disabled={isPending}
          className={`h-9 text-sm font-semibold rounded-xl cursor-pointer ${
            section.isVisible
              ? "border-emerald-300 text-emerald-800 bg-emerald-50/60 hover:bg-emerald-100"
              : "border-stone-300 text-stone-600 bg-stone-50 hover:bg-stone-100"
          }`}
          title={section.isVisible ? "Ẩn khối này trên web" : "Bật hiển thị khối này trên web"}
        >
          {section.isVisible ? (
            <>
              <Eye className="w-4 h-4 sm:mr-1.5 text-emerald-600" />
              <span className="hidden sm:inline">Hiện</span>
            </>
          ) : (
            <>
              <EyeOff className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Ẩn</span>
            </>
          )}
        </Button>

        {/* Nút Thứ tự Lên / Xuống */}
        <div className="flex items-center border border-border rounded-xl overflow-hidden bg-brand-soft">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={index === 0 || isPending}
            className="p-2 hover:bg-muted text-muted-foreground hover:text-brand-primary-text transition-colors disabled:opacity-30 cursor-pointer"
            title="Đẩy lên trước"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div className="w-[1px] h-4 bg-border" />
          <button
            type="button"
            onClick={onMoveDown}
            disabled={index === totalSections - 1 || isPending}
            className="p-2 hover:bg-muted text-muted-foreground hover:text-brand-primary-text transition-colors disabled:opacity-30 cursor-pointer"
            title="Đẩy xuống dưới"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>

        {/* Nút Xóa */}
        <button
          type="button"
          onClick={onDelete}
          disabled={isPending}
          className="p-2 rounded-xl text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer"
          title="Xóa section này"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        {/* Nút Lưu CSDL Duy Nhất */}
        <Button
          onClick={onSave}
          loading={isPending}
          className="h-9 text-sm bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-4.5 cursor-pointer font-bold shadow-xs hover:shadow-md transition-all ring-1 ring-accent/50"
        >
          <Save className="w-4 h-4 mr-2 text-hef-gold" />
          <span>{isPending ? "Đang lưu..." : "Lưu Thay Đổi"}</span>
        </Button>
      </div>
    </div>
  );
}
