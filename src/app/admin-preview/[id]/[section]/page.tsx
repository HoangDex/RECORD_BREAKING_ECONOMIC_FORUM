import { Suspense } from "react";
import { LoadingStatus } from "@/components/ui/loading";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { notFound } from "next/navigation";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { SectionPreviewDocument } from "@/features/pages/components/dashboard/section-preview-document";
import { pageService } from "@/features/pages/services/page.service";

export default async function SectionPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; section: string }>;
  searchParams: Promise<{ scope?: string }>;
}) {
  if (!(await getCmsUser())) notFound();

  const { id, section } = await params;
  const page = await pageService.getPageById(id);
  if (!page?.sections.some(({ id }) => id === section)) notFound();

  const fullPage = (await searchParams).scope === "page";
  const settings = fullPage ? await getPublicSiteSettings() : undefined;
  const previewPath = page.slug === "home" || page.slug === "trang-chu" ? "/" : "/" + page.slug;

  return (
    <SectionPreviewDocument
      pageId={page.id}
      sectionId={section}
      fullPage={fullPage}
      header={settings && <Header settings={settings} previewPath={previewPath} />}
      footer={settings && <Footer settings={settings} />}
      initialContent={(
        <Suspense fallback={<LoadingStatus label="Đang tải nội dung…" className="justify-center p-6" />}>
          <CmsPageContent page={page} previewSection={fullPage ? undefined : section} previewPage={fullPage} />
        </Suspense>
      )}
    />
  );
}
