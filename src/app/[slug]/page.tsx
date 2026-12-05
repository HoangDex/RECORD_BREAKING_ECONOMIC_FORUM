import type { Metadata } from "next";
import { CmsPageContent } from "@/features/pages/components/cms-page-content";
import {
  getPublicPageMetadata,
  requirePublicPage,
} from "@/features/pages/services/public-page.service";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return getPublicPageMetadata((await params).slug);
}

export default async function CustomCmsPage({ params }: PageProps) {
  const page = await requirePublicPage((await params).slug);
  return <CmsPageContent page={page} />;
}
