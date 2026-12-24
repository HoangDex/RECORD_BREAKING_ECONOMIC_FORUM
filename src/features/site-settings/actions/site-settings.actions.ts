"use server";

import { revalidatePath, updateTag } from "next/cache";
import { PUBLIC_BRAND_TAG, PUBLIC_CONTENT_TAG } from "@/lib/public-content-cache";
import { markPublicContentChanged } from "@/lib/content-revision";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { z } from "zod";
import { siteSettingsSchema } from "../schemas/site-settings.schema";
import { siteSettingsService } from "../services/site-settings.service";
import type { SiteSettings } from "../types/site-settings.types";

export async function saveSiteSettingsAction(
  input: SiteSettings,
  revision: string | null
) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập để sửa nội dung website." };
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { success: false, error: `${issue.path.join(".")}: ${issue.message}` };
  }
  const expectedRevision = z.iso.datetime().nullable().safeParse(revision);
  if (!expectedRevision.success) return { success: false, error: "Tải lại cấu hình trước khi lưu." };
  let saved: string | null;
  try {
    saved = await siteSettingsService.save(parsed.data, expectedRevision.data);
    if (!saved) return { success: false, conflict: true, error: "Cấu hình đã được lưu ở phiên khác. Thay đổi của bạn vẫn còn trong biểu mẫu." };
  } catch {
    return {
      success: false,
      error: "Không thể lưu cấu hình vào PostgreSQL. Kiểm tra kết nối và migration.",
    };
  }
  await markPublicContentChanged();
  updateTag(PUBLIC_BRAND_TAG);
  updateTag(PUBLIC_CONTENT_TAG);
  revalidatePath("/", "layout");
  return { success: true, data: { settings: parsed.data, revision: saved } };
}
