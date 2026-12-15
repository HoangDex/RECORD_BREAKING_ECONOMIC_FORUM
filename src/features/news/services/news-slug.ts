import { prisma } from "@/lib/prisma";
import { newsSlugFromTitle } from "../data/news-slug";

export async function withNewsSlug<T>(
  title: string,
  newsId: string | undefined,
  save: (slug: string, reserve: boolean) => Promise<T>,
): Promise<T> {
  for (let occurrence = 1; occurrence <= 100; occurrence++) {
    const slug = newsSlugFromTitle(title, occurrence);
    const reserved = await prisma.newsSlug.findFirst({
      where: { slug: { equals: slug, mode: "insensitive" } },
      select: { slug: true, newsId: true },
    });
    if (reserved && reserved.newsId !== newsId) continue;

    try {
      return await save(slug, reserved?.slug !== slug);
    } catch (error) {
      // A concurrent write can claim the same slug after the lookup.
      if (typeof error !== "object" || error === null || !("code" in error) || error.code !== "P2002") throw error;
    }
  }
  throw new Error("Có quá nhiều bài viết trùng tiêu đề. Hãy chọn tiêu đề cụ thể hơn.");
}
