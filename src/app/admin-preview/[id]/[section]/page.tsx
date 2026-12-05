import { notFound } from "next/navigation";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import { SectionPreviewDocument } from "@/features/pages/components/dashboard/section-preview-document";
import { pageService } from "@/features/pages/services/page.service";

export default async function SectionPreviewPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  if (!(await getCmsUser())) notFound();

  const { id, section } = await params;
  const page = await pageService.getPageById(id);
  if (!page?.sections.some(({ id }) => id === section)) notFound();

  return (
    <SectionPreviewDocument
      pageId={page.id}
      sectionId={section}
      homeHero={page.slug === "home" && section === "hero"}
      initialContent={<CmsPageContent page={page} previewSection={section} />}
    />
  );
}
