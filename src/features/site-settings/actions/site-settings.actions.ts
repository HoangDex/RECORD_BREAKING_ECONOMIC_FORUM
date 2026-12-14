"use server";

import { revalidatePath } from "next/cache";
import { PUBLIC_BRAND_TAG, revalidatePublicContent } from "@/lib/public-content-cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import type { ApiResponse } from "@/types";
import { siteSettingsSchema } from "../schemas/site-settings.schema";
import { siteSettingsService } from "../services/site-settings.service";
import type { SiteSettings } from "../types/site-settings.types";

export async function saveSiteSettingsAction(
  input: SiteSettings
): Promise<ApiResponse<SiteSettings>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập để sửa nội dung website." };
  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { success: false, error: `${issue.path.join(".")}: ${issue.message}` };
  }
  try {
    await siteSettingsService.save(parsed.data);
  } catch {
    return {
      success: false,
      error: "Không thể lưu cấu hình vào PostgreSQL. Kiểm tra kết nối và migration.",
    };
  }
  revalidatePublicContent(PUBLIC_BRAND_TAG);
  revalidatePath("/", "layout");
  return { success: true, data: parsed.data, message: "Đã lưu cấu hình website" };
}
