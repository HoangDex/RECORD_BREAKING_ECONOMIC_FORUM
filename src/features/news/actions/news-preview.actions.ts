"use server";

import { getCmsUser } from "@/features/auth/services/cms-session";
import { createNewsSchema } from "@/features/pages/schemas/master-data.schema";
import { sanitizeNewsContent } from "../services/news-content";

export async function previewNewsContent(content: unknown) {
  if (!(await getCmsUser())) return { error: "Đăng nhập lại để xem trước bài viết." };
  const result = createNewsSchema.shape.content.safeParse(content);
  if (!result.success) return { error: result.error.issues[0]?.message || "Nội dung không hợp lệ." };

  return { content: sanitizeNewsContent(result.data ?? "") };
}
