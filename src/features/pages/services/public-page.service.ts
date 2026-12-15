import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cachePublicRead } from "@/lib/public-content-cache";
import { replaceLegacySiteName } from "@/config/site";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { pageService } from "./page.service";

export const getPublicPage = cachePublicRead("published-page", async (slug: string) => {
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
  const [page, settings] = await Promise.all([getPublicPage(slug), getPublicSiteSettings()]);
  if (!page) return fallback;
  const seo = page.seoProps;
  const home = slug === "home" || slug === "trang-chu";
  const homeTitle = home ? settings.metadata.title : undefined;
  const homeDescription = home ? settings.metadata.description : undefined;
  const title = seo?.metaTitle || homeTitle || page.title;
  const description = seo?.metaDescription || homeDescription || page.description ||
    settings.metadata.description || fallback.description || undefined;
  const socialTitle = seo?.metaTitle || homeTitle || fallback.openGraph?.title || page.title;
  const socialDescription = seo?.metaDescription || homeDescription ||
    page.description || fallback.openGraph?.description || description;
  const shareImage = seo?.ogImage || settings.metadata.shareImage;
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
      siteName: settings.brand.subtitle,
      title: typeof socialTitle === "string" ? replaceLegacySiteName(socialTitle) : socialTitle,
      description: socialDescription ? replaceLegacySiteName(socialDescription) : socialDescription,
      images: shareImage ? [shareImage] : fallback.openGraph?.images,
    },
  };
}
