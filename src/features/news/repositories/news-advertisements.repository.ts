import { prisma } from "@/lib/prisma";
import { cachePublicRead } from "@/lib/public-content-cache";
import type { AdvertisementCatalogRecord } from "../data/news-advertisements";

const advertisementOrder = [{ createdAt: "asc" }, { id: "asc" }] as const;

export async function getAdvertisementCatalog(): Promise<AdvertisementCatalogRecord[]> {
  const ads = await prisma.newsAdvertisement.findMany({
    orderBy: [...advertisementOrder],
    include: { _count: { select: { placements: true } } },
  });
  return ads.map(({ createdAt, updatedAt, _count, ...ad }) => ({
    ...ad,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    articleCount: _count.placements,
  }));
}

export async function getArticleAdvertisementIds(newsId: string) {
  const news = await prisma.news.findUnique({
    where: { id: newsId },
    select: {
      useDefaultAdvertisements: true,
      advertisementPlacements: {
        orderBy: { position: "asc" },
        select: { advertisementId: true },
      },
    },
  });
  return news && !news.useDefaultAdvertisements ? news.advertisementPlacements.map(({ advertisementId }) => advertisementId) : null;
}

export const readArticleAdvertisements = cachePublicRead("article-advertisements", async (newsId: string) => {
  const selection = await getArticleAdvertisementIds(newsId);
  if (selection === null) {
    return prisma.newsAdvertisement.findMany({
      where: { isDefault: true, visible: true },
      orderBy: [...advertisementOrder],
    });
  }
  if (!selection.length) return [];

  const ads = await prisma.newsAdvertisement.findMany({ where: { id: { in: selection }, visible: true } });
  const byId = new Map(ads.map((ad) => [ad.id, ad]));
  return selection.flatMap((id) => {
    const ad = byId.get(id);
    return ad ? [ad] : [];
  });
});
