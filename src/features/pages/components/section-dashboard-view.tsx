"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/ui/app-link";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { timelineSubtitle } from "@/features/forum/data/forum-timeline";
import { resolveActiveForumYear } from "@/features/forum/data/forum-event-details";
import { useShowNavigationLoading } from "@/components/ui/navigation-loading";
import { Input } from "@/components/ui/input";
import { saveSectionContentAction } from "../actions/page.actions";
import { PAGE_QUERY_KEYS } from "../hooks/use-page-sections-query";
import type { PageEntity, PageSection } from "../types/page.types";
import { SectionDashboardPreview, SectionFormDispatcher } from "./dashboard";
import { getPageSectionLabel } from "./dashboard/section-meta";

interface SectionDashboardViewProps {
  page: PageEntity;
  publicUrl: string;
}

export function SectionDashboardView({ page, publicUrl }: SectionDashboardViewProps) {
  const showNavigationLoading = useShowNavigationLoading();
  const params = useSearchParams();
  const [selectedSectionId, setSelectedSectionId] = useState(params.get("section") ?? page.sections[0]?.id);
  const [showPreview, setShowPreview] = useState(true);
  const section = page.sections.find(({ id }) => id === selectedSectionId) ?? page.sections[0];

  if (!section) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
        Chưa có nội dung để biên tập.
      </p>
    );
  }

  return (
    <SectionEditor
      key={section.id}
      page={page}
      publicUrl={publicUrl}
      section={section}
      showPreview={showPreview}
      onSelectSection={(id) => {
        showNavigationLoading?.();
        setSelectedSectionId(id);
      }}
      onTogglePreview={() => setShowPreview((visible) => !visible)}
    />
  );
}

function SectionEditor({
  page,
  publicUrl,
  section,
  showPreview,
  onSelectSection,
  onTogglePreview,
}: SectionDashboardViewProps & {
  section: PageSection;
  showPreview: boolean;
  onSelectSection: (id: string) => void;
  onTogglePreview: () => void;
}) {
  const queryClient = useQueryClient();
  const operations = useOperationFeedback();
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [expandedPreview, setExpandedPreview] = useState(false);
  const [previewRevision, setPreviewRevision] = useState(0);
  const [changes, setChanges] = useState<Record<string, unknown>>({});
  const [isSaving, setIsSaving] = useState(false);
  const { uploading, reportUpload } = useImageUploadStatus();
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>();
  const isDirty = Object.keys(changes).length > 0;
  const propsData = useMemo(() => ({ ...section.props, ...changes }), [section.props, changes]);
  const savedTitle = section.title?.toLowerCase() === section.id.toLowerCase() ? "" : section.title;
  const title = typeof propsData.title === "string" ? propsData.title : savedTitle ?? "";
  const rawSubtitle = typeof propsData.subtitle === "string" ? propsData.subtitle : section.subtitle ?? "";
  const forumTimeline = page.slug === "forum" && section.id === "timeline";
  const subtitle = forumTimeline && !Object.hasOwn(changes, "subtitle")
    ? timelineSubtitle(rawSubtitle)
    : rawSubtitle;
  const chooseArticle = page.slug === "news" && ["featured", "featured_news"].includes(section.id);
  const projectDirectory = page.slug === "projects" && section.id === "directory";
  const projectProposal = page.slug === "projects" && section.id === "cta";
  const managedLogos = section.id === "partners" && ["home", "about", "forum"].includes(page.slug);
  const forumSessions = page.slug === "forum" && (section.id === "sessions" || section.id === "FORUM_SESSIONS");
  const fixedAboutHeading = page.slug === "about" && ["council", "executive"].includes(section.id);
  const showTitle = !managedLogos && !chooseArticle && !projectDirectory && !projectProposal && !fixedAboutHeading && (forumSessions || Object.hasOwn(propsData, "title") || !!savedTitle);
  const showSubtitle = showTitle && !(page.slug === "about" && section.id === "banner") && (forumSessions || Object.hasOwn(propsData, "subtitle") || !!section.subtitle);

  useEffect(() => {
    const editor = editorRef.current;
    const toolbar = toolbarRef.current;
    if (!editor || !toolbar) return;
    const observer = new ResizeObserver(() => {
      editor.style.setProperty("--editor-toolbar-height", `${toolbar.offsetHeight}px`);
    });
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, []);

  function updateProp(key: string, value: unknown) {
    setChanges((current) => ({ ...current, [key]: value }));
    setFeedback(undefined);
  }

  async function saveSection() {
    if (isSaving || uploading || !isDirty) return;

    setIsSaving(true);
    setFeedback(undefined);
    const operation = operations?.begin("Đang lưu nội dung trang…");
    try {
      const result = await saveSectionContentAction(page.slug, section.id, changes);
      if (!result.success || !result.data) throw new Error(result.error || "Không thể lưu nội dung.");
      const updated = result.data;

      queryClient.setQueryData(PAGE_QUERY_KEYS.detail(page.id), updated);
      queryClient.setQueryData(PAGE_QUERY_KEYS.detail(updated.slug), updated);
      setChanges({});
      setFeedback({ message: "Đã lưu nội dung." });
      operation?.success("Đã lưu thay đổi của trang");
    } catch (error) {
      operation?.error("Lưu nội dung thất bại");
      setFeedback({ message: error instanceof Error ? error.message : "Không thể lưu nội dung.", error: true });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div ref={editorRef} className="space-y-4">
      <div ref={toolbarRef} className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-sm">
        <label className="flex w-full min-w-0 items-center gap-2 text-xs font-semibold text-muted-foreground sm:w-auto sm:flex-1">
          <span className="shrink-0">Vị trí trên trang</span>
          <select
            className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-2 font-medium text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:max-w-80"
            value={section.id}
            disabled={isSaving || uploading}
            onChange={(event) => {
              if (!isDirty || window.confirm("Bỏ các thay đổi chưa lưu?")) onSelectSection(event.target.value);
            }}
          >
            {page.sections.map((item) => (
              <option value={item.id} key={item.id}>{getPageSectionLabel(page.slug, item)}</option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" aria-expanded={showPreview} aria-controls="cms-section-preview" onClick={onTogglePreview} className="hidden h-10 xl:inline-flex">
            <Eye className="size-4" aria-hidden />
            {showPreview ? "Ẩn xem trước" : "Xem trước"}
          </Button>
          <Button type="button" variant="outline" aria-haspopup="dialog" onClick={() => setExpandedPreview(true)} className="h-10 xl:hidden">
            <Eye className="size-4" aria-hidden />
            Xem trước
          </Button>
          {!managedLogos && <Button type="button" onClick={saveSection} loading={isSaving || uploading} disabled={!isDirty} className="h-10">
            <Save className="size-4" aria-hidden />
            {uploading ? "Đang tải tệp…" : isSaving ? "Đang lưu…" : page.isPublished ? "Lưu thay đổi" : "Lưu bản nháp"}
          </Button>}
        </div>
        {feedback && (
          <p role={feedback.error ? "alert" : "status"} className={`w-full text-xs ${feedback.error ? "text-destructive" : "text-primary"}`}>
            {feedback.message}
          </p>
        )}
      </div>

      <div className={showPreview ? "grid items-start gap-4 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] xl:gap-5" : "grid gap-4"}>
        <div className="@container min-w-0 rounded-xl border border-border bg-card">
          <h2 className="border-b border-border px-4 py-3 font-semibold text-primary sm:px-5">
            {getPageSectionLabel(page.slug, section)}
          </h2>
          <fieldset disabled={isSaving || uploading} className="min-w-0 space-y-4 p-4 sm:p-5">
            {showTitle && (
              <div className="grid gap-3 rounded-lg bg-muted/50 p-3">
                <label className="grid gap-1 text-xs font-semibold">
                  Tiêu đề hiển thị
                  <Input value={title} onChange={(event) => updateProp("title", event.target.value)} className="h-10 bg-card" />
                  {forumSessions && <span className="font-normal text-muted-foreground">
                    Website hiển thị đúng tiêu đề đã nhập. Để trống để tiêu đề tự đếm số phiên đang chọn.
                  </span>}
                </label>
                {showSubtitle && (
                  <label className="grid gap-1 text-xs font-semibold">
                    Dòng chữ dưới tiêu đề
                    <Input value={subtitle} onChange={(event) => updateProp("subtitle", event.target.value)} className="h-10 bg-card" />
                  </label>
                )}
              </div>
            )}
            {managedLogos ? (
              <div className="space-y-3 text-sm">
                <p className="text-muted-foreground">Chọn nhóm logo hiển thị ở trang này trong mục Logo đối tác.</p>
                <Link href="/admin/logos" className="font-semibold text-primary underline underline-offset-4">Mở quản lý logo</Link>
              </div>
            ) : (
              <ImageUploadScope.Provider value={reportUpload}>
                <SectionFormDispatcher
                  activeForumYear={resolveActiveForumYear(page.props.hero?.activeForumYear, page.props.hero?.forumCalendars)}
                  pageSlug={page.slug}
                  type={section.type}
                  propsData={propsData}
                  onChange={updateProp}
                  onPreviewRefresh={() => setPreviewRevision((revision) => revision + 1)}
                />
              </ImageUploadScope.Provider>
            )}
            {isDirty && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="text-xs text-muted-foreground">Có thay đổi chưa lưu</span>
                <Button type="button" variant="ghost" onClick={() => setChanges({})}>Khôi phục nội dung đã lưu</Button>
              </div>
            )}
          </fieldset>
        </div>

        <aside id="cms-section-preview" className={`${showPreview ? "xl:block" : ""} hidden min-w-0 self-start xl:sticky xl:top-[calc(var(--editor-toolbar-height,4rem)+1rem)] xl:max-h-[calc(100dvh-5rem-var(--editor-toolbar-height,4rem))] xl:overflow-auto xl:overscroll-contain`}>
          {(showPreview || expandedPreview) && (
            <SectionDashboardPreview
              key={previewRevision}
              pageId={page.id}
              sectionId={section.id}
              changes={changes}
              publicUrl={page.isPublished ? publicUrl : undefined}
              isVisible={managedLogos || section.isVisible}
              expanded={expandedPreview}
              onExpandedChange={setExpandedPreview}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
