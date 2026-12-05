import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { pageService } from "./page.service";

export const getPublicPage = cache(async (slug: string) => {
  const page = await pageService.getPageBySlug(slug);
  return page?.isPublished ? page : null;
});

export async function requirePublicPage(slug: string) {
  const page = await getPublicPage(slug);
  if (!page) notFound();
  return page;
}

export async function getPublicPageMetadata(
  slug: string,
  fallback: Metadata = {}
): Promise<Metadata> {
  const page = await getPublicPage(slug);
  if (!page) return fallback;
  const seo = page.seoProps;
  const title = seo?.metaTitle || page.title || fallback.title;
  const description = seo?.metaDescription || page.description || fallback.description || undefined;
  return {
    ...fallback,
    title,
    description,
    keywords: seo?.keywords ?? fallback.keywords,
    alternates: seo?.canonicalUrl
      ? { ...fallback.alternates, canonical: seo.canonicalUrl }
      : fallback.alternates,
    openGraph: {
      ...fallback.openGraph,
      title: seo?.metaTitle || fallback.openGraph?.title || page.title,
      description: seo?.metaDescription || fallback.openGraph?.description || description,
      images: seo?.ogImage ? [seo.ogImage] : fallback.openGraph?.images,
    },
  };
}
