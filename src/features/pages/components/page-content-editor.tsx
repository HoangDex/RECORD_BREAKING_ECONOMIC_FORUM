"use client";

import type { PageEntity } from "../types/page.types";
import { usePageDetailQuery } from "../hooks/use-page-sections-query";
import { EditorHeader } from "./editor-header";
import { SectionDashboardView } from "./section-dashboard-view";

export function PageContentEditor({ initialPage }: { initialPage: PageEntity }) {
  const { data: page = initialPage } = usePageDetailQuery(initialPage);
  const publicUrl = `/${["home", "trang-chu"].includes(page.slug) ? "" : page.slug}`;

  return (
    <div className="space-y-4">
      <EditorHeader pageName={page.name} isPublished={page.isPublished} publicUrl={publicUrl} />
      <SectionDashboardView key={page.id} page={page} publicUrl={publicUrl} />
    </div>
  );
}
