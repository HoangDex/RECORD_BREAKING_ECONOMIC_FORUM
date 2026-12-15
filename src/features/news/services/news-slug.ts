import { prisma } from "@/lib/prisma";
import { newsSlugFromTitle } from "../data/news-slug";

export async function ensureNewsSlugAvailable(slug: string, newsId?: string) {
  const existing = await prisma.news.findFirst({
    where: {
      slug: { equals: slug, mode: "insensitive" },
      ...(newsId ? { id: { not: newsId } } : {}),
    },
    select: { id: true },
  });
  if (existing) throw new Error("Tên trong đường dẫn đã được bài viết khác sử dụng.");
}

export async function withNewsSlug<T>(title: string, save: (slug: string) => Promise<T>): Promise<T> {
  for (let occurrence = 1; occurrence <= 100; occurrence++) {
    const slug = newsSlugFromTitle(title, occurrence);
    const existing = await prisma.news.findFirst({
      where: { slug: { equals: slug, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) continue;

    try {
      return await save(slug);
    } catch (error) {
      // A concurrent create can claim the slug after the lookup.
      if (typeof error !== "object" || error === null || !("code" in error) || error.code !== "P2002") throw error;
    }
  }
  throw new Error("Có quá nhiều bài viết trùng tiêu đề. Hãy chọn tiêu đề cụ thể hơn.");
}
