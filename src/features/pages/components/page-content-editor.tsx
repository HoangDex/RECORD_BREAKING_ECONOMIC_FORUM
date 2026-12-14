"use client";

import { Tabs } from "@base-ui/react/tabs";
import { useShowNavigationLoading } from "@/components/ui/navigation-loading";
import type { PageEntity } from "../types/page.types";
import { usePageDetailQuery } from "../hooks/use-page-sections-query";
import { EditorHeader } from "./editor-header";
import { PageMetadataForm } from "./page-metadata-form";
import { SectionDashboardView } from "./section-dashboard-view";

const tabClass = "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring data-active:bg-primary data-active:text-primary-foreground";

export function PageContentEditor({ initialPage }: { initialPage: PageEntity }) {
  const showLoading = useShowNavigationLoading();
  const { data: page = initialPage } = usePageDetailQuery(initialPage);
  const publicUrl = `/${["home", "trang-chu"].includes(page.slug) ? "" : page.slug}`;

  return (
    <div className="space-y-4">
      <EditorHeader pageName={page.name} isPublished={page.isPublished} publicUrl={publicUrl} />
      <Tabs.Root key={page.id} defaultValue="content" className="space-y-4" onValueChange={() => showLoading?.()}>
        <Tabs.List aria-label="Biên tập trang" className="inline-flex gap-1 rounded-lg border border-border bg-card p-1">
          <Tabs.Tab value="content" className={tabClass}>Nội dung</Tabs.Tab>
          <Tabs.Tab value="metadata" className={tabClass}>Thông tin chia sẻ</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="content" keepMounted>
          <SectionDashboardView page={page} publicUrl={publicUrl} />
        </Tabs.Panel>
        <Tabs.Panel value="metadata" keepMounted>
          <PageMetadataForm page={page} publicUrl={publicUrl} />
        </Tabs.Panel>
      </Tabs.Root>
    </div>
  );
}
