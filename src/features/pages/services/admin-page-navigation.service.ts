import { cache } from "react";
import { pageService } from "./page.service";

const getAdminPages = cache(() => pageService.getAllPages());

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
