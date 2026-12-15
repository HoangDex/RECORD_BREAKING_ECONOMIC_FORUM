/**
 * COMPONENT: FORUM RESOURCES SECTION (THƯ VIỆN & TÀI LIỆU THEO ĐÚNG WIREFRAME PRD)
 * Hỗ trợ danh sách file tải có dung lượng & loại file.
 */

"use client";

import { useState } from "react";
import { FileText, Download, Sparkles, BookOpen } from "lucide-react";
import { useShowNavigationLoading } from "@/components/ui/navigation-loading";
import { Badge } from "@/components/ui/badge";
import { FadeIn, StaggerContainer, StaggerItem, InteractiveCard } from "@/components/animations";
import { forumDownloadUrl } from "../data/forum-editor-content";
import type { ForumResource } from "../types/forum-edition.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface ForumResourcesSectionProps {
  resources: ForumResource[];
  content?: UniversalSectionProps;
}

type TabType = "all" | "ky-yeu" | "tham-luan";

export function ForumResourcesSection({ resources, content }: ForumResourcesSectionProps) {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const showNavigationLoading = useShowNavigationLoading();

  function selectTab(tab: TabType) {
    if (activeTab === tab) return;
    showNavigationLoading?.();
    setActiveTab(tab);
  }

  const filteredResources = resources.filter((res) => {
    if (activeTab === "all") return true;
    if (activeTab === "ky-yeu") return res.category === "ky-yeu" || res.category === "bao-cao";
    return res.category === "tham-luan" || res.category === "chuong-trinh";
  });

  return (
    <section
      id="tai-lieu"
      className="py-12 sm:py-16 bg-brand-soft border-t border-brand-divider scroll-mt-28"
    >
      <div className="container mx-auto px-4 sm:px-8 max-w-6xl space-y-8">
        {/* Header mục tài liệu */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <FadeIn direction="up" className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-hef-gold/15 text-brand-primary-text">
              <Sparkles className="w-3.5 h-3.5 text-hef-gold" />
              <span>
                <TranslatedText>{content?.badge ?? "Thư Viện & Tài Liệu"}</TranslatedText>
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-foreground tracking-tight">
              <TranslatedText>{content?.title ?? "Kỷ Yếu, Tham Luận & Tư Liệu"}</TranslatedText>
            </h2>
            <p className="text-sm text-brand-subtle-text max-w-xl">
              <TranslatedText>
                {content?.subtitle ?? "Tài liệu chính thức được phép công bố và kỷ yếu nghiên cứu có chỉ số ISBN."}
              </TranslatedText>
            </p>
          </FadeIn>

          {/* Bộ lọc tab tinh gọn */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar shrink-0 text-xs">
            <button
              type="button"
              onClick={() => selectTab("all")}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                activeTab === "all"
                  ? "bg-hef-jade text-primary-foreground shadow-2xs"
                  : "bg-card text-brand-subtle-text border border-brand-divider hover:border-hef-jade"
              }`}
            >
              <UiText>Tất cả</UiText>
            </button>
            <button
              type="button"
              onClick={() => selectTab("ky-yeu")}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                activeTab === "ky-yeu"
                  ? "bg-hef-jade text-primary-foreground shadow-2xs"
                  : "bg-card text-brand-subtle-text border border-brand-divider hover:border-hef-jade"
              }`}
            >
              <UiText>Kỷ yếu & Báo cáo</UiText>
            </button>
            <button
              type="button"
              onClick={() => selectTab("tham-luan")}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                activeTab === "tham-luan"
                  ? "bg-hef-jade text-primary-foreground shadow-2xs"
                  : "bg-card text-brand-subtle-text border border-brand-divider hover:border-hef-jade"
              }`}
            >
              <UiText>Tham luận</UiText>
            </button>
          </div>
        </div>

        {/* Danh sách File Tải (Wireframe Mobile & Desktop) */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredResources.map((res) => {
            const downloadUrl = forumDownloadUrl(res.downloadUrl);
            return (
              <StaggerItem key={res.id}>
                <InteractiveCard className="flex items-center justify-between p-4 bg-card rounded-xl border border-brand-divider shadow-2xs hover:border-hef-jade transition-colors gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-hef-jade/10 rounded-lg text-brand-primary-text shrink-0">
                      {res.category === "ky-yeu" ? (
                        <BookOpen className="w-5 h-5 text-hef-gold" />
                      ) : (
                        <FileText className="w-5 h-5 text-hef-gold" />
                      )}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="text-[9px] font-bold uppercase border-hef-gold text-brand-primary-text px-1.5 py-0"
                        >
                          {res.type.toUpperCase()}
                        </Badge>
                        <span className="text-[11px] text-brand-subtle-text">{res.fileSize}</span>
                        {res.category === "ky-yeu" && (
                          <span className="text-[10px] font-mono text-hef-gold font-semibold">
                            ISBN
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-serif font-bold text-foreground truncate">
                        <TranslatedText>{res.title}</TranslatedText>
                      </h3>
                    </div>
                  </div>

                  {downloadUrl ? <div className="shrink-0">
                    <a
                      href={downloadUrl}
                      download={downloadUrl.startsWith("/") ? "" : undefined}
                      target={downloadUrl.startsWith("/") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      aria-label={`Tải về: ${res.title}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-hef-jade text-brand-primary-text hover:bg-hef-jade hover:text-white transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">
                        <UiText>Tải về</UiText>
                      </span>
                    </a>
                  </div> : <span className="shrink-0 text-xs text-muted-foreground"><UiText>Chưa có tệp</UiText></span>}
                </InteractiveCard>
              </StaggerItem>
            );
          })}
          {!filteredResources.length && <p className="text-sm text-muted-foreground"><UiText>Chưa có tài liệu trong mục này.</UiText></p>}
        </StaggerContainer>
      </div>
    </section>
  );
}
