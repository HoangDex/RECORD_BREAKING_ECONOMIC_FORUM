import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { DEFAULT_HEF_PAGES } from "../data/default-pages.data";

const defaultOrders = new Map(DEFAULT_HEF_PAGES.map(({ slug, order }) => [slug, order]));

const getAdminPages = cache(async () => {
  try {
    const pages = await prisma.page.findMany({
      select: { id: true, name: true, slug: true, sortOrder: true, isPublished: true, updatedAt: true },
      orderBy: { createdAt: "asc" },
    });
    return pages
      .sort((a, b) => (a.sortOrder ?? defaultOrders.get(a.slug) ?? 1) - (b.sortOrder ?? defaultOrders.get(b.slug) ?? 1))
      .map(({ id, name, slug, isPublished, updatedAt }) => ({ id, name, slug, isPublished, updatedAt: updatedAt.toISOString() }));
  } catch {
    return DEFAULT_HEF_PAGES.map(({ id, name, slug, isPublished }) => ({ id, name, slug, isPublished, updatedAt: undefined }));
  }
});

export async function getAdminPageNavigation() {
  const pages = await getAdminPages();
  return pages.map(({ id, name, slug }) => ({ id, name, slug }));
}

export async function getAdminPageOverview() {
  const pages = await getAdminPages();
  // The repository supplies sample pages without timestamps if the database is unavailable.
  if (pages.some(({ updatedAt }) => !updatedAt)) return null;
  return pages.map(({ id, name, slug, isPublished, updatedAt }) => ({ id, name, slug, isPublished, updatedAt }));
}
