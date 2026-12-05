import { NextResponse } from "next/server";
import { INITIAL_POSTS } from "@/lib/mock-data";
import { postService } from "@/services";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const search = searchParams.get("search") || undefined;

  try {
    // Thử truy vấn từ Prisma Service (PostgreSQL)
    const result = await postService.getPosts({ category, search });
    if (result.items.length > 0) {
      return NextResponse.json({
        success: true,
        data: result.items,
        total: result.total,
      });
    }
  } catch {
    // Fallback sang mock data nếu database chưa kết nối
  }

  let filtered = [...INITIAL_POSTS];

  if (category && category !== "all") {
    filtered = filtered.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(s) ||
        p.content.toLowerCase().includes(s) ||
        p.tags.some((t) => t.toLowerCase().includes(s))
    );
  }

  return NextResponse.json({
    success: true,
    data: filtered,
    total: filtered.length,
  });
}
