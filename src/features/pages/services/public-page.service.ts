import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { replaceLegacySiteName, siteConfig } from "@/config/site";
import { pageService } from "./page.service";

export const getPublicPage = cache(async (slug: string) => {
  await connection();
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
  const title = seo?.metaTitle || page.title;
  const description = seo?.metaDescription || page.description || fallback.description || undefined;
  const socialTitle = seo?.metaTitle || fallback.openGraph?.title || page.title;
  const socialDescription = seo?.metaDescription || fallback.openGraph?.description || description;
  return {
    ...fallback,
    title: title ? replaceLegacySiteName(title) : fallback.title,
    description: description ? replaceLegacySiteName(description) : description,
    keywords: seo?.keywords ?? fallback.keywords,
    alternates: seo?.canonicalUrl
      ? { ...fallback.alternates, canonical: seo.canonicalUrl }
      : fallback.alternates,
    openGraph: {
      ...fallback.openGraph,
      siteName: siteConfig.vietnameseName,
      title: typeof socialTitle === "string" ? replaceLegacySiteName(socialTitle) : socialTitle,
      description: socialDescription ? replaceLegacySiteName(socialDescription) : socialDescription,
      images: seo?.ogImage ? [seo.ogImage] : fallback.openGraph?.images,
    },
  };
}
