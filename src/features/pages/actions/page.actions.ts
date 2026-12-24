/**
 * LAYER 5A: SERVER ACTIONS LAYER (Page & Sections Mutations)
 * Cung cấp các thao tác Server Actions cho trang quản trị Admin CMS
 */

"use server";

import { updateTag } from "next/cache";
import { markPublicContentChanged } from "@/lib/content-revision";
import { PUBLIC_CONTENT_TAG } from "@/lib/public-content-cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import {
  createPageSchema,
  updatePageSchema,
  addSectionSchema,
  updateSectionSchema,
  universalSectionPropsSchema,
  reorderSectionsSchema,
  type CreatePageInput,
  type UpdatePageInput,
  type AddSectionInput,
  type UpdateSectionInput,
} from "../schemas/page.schema";
import { pageService } from "../services/page.service";
import { validateSectionPropsContract } from "../schemas/contracts";
import { revalidatePageAndPublic, revalidatePagePaths } from "../services/page-revalidation";
import type { ApiResponse } from "@/types";
import type { PageEntity, UniversalSectionProps } from "../types/page.types";

/**
 * Server Action: Tạo mới một trang web
 */
export async function createPageAction(input: CreatePageInput): Promise<ApiResponse<PageEntity>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  const validation = createPageSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu trang không hợp lệ",
    };
  }

  try {
    const page = await pageService.createPage(validation.data);
    await revalidatePageAndPublic(page.slug, page.id);
    return {
      success: true,
      data: page,
      message: "Tạo trang thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi tạo trang",
    };
  }
}

/**
 * Server Action: Cập nhật thông tin trang
 */
export async function updatePageAction(
  id: string,
  input: UpdatePageInput
): Promise<ApiResponse<PageEntity>> {
  const user = await getCmsUser();
  if (!user) return { success: false, error: "Vui lòng đăng nhập để cập nhật thông tin trang." };

  const validation = updatePageSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ",
    };
  }

  if (user.role !== "ADMIN" && (!validation.data.seoProps || Object.keys(validation.data).some((field) => field !== "seoProps"))) {
    return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };
  }

  try {
    const updated = await pageService.updatePage(id, validation.data);
    if (!updated) return { success: false, error: "Không tìm thấy trang" };

    await revalidatePageAndPublic(updated.slug, id);
    return {
      success: true,
      data: updated,
      message: "Cập nhật trang thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi cập nhật trang",
    };
  }
}

/**
 * Server Action: Thêm Section mới vào trang
 */
export async function addSectionAction(
  pageId: string,
  input: AddSectionInput
): Promise<ApiResponse<PageEntity>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  const validation = addSectionSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu section không hợp lệ",
    };
  }

  try {
    const updated = await pageService.addSection(pageId, validation.data);
    if (!updated) return { success: false, error: "Không tìm thấy trang để thêm section" };

    await revalidatePageAndPublic(updated.slug, pageId);
    return {
      success: true,
      data: updated,
      message: "Thêm section thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi thêm section",
    };
  }
}

export async function saveSectionContentAction(
  slug: string,
  sectionId: string,
  input: unknown
): Promise<ApiResponse<PageEntity>> {
  const user = await getCmsUser();
  if (!user) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const contract = validateSectionPropsContract(slug, sectionId, input, true);
  // The CMS also edits supported fields outside strict public API contracts.
  const validation = contract.success ? contract : universalSectionPropsSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: validation.error?.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ" };
  }

  const changes = validation.data as UniversalSectionProps;
  if (user.role !== "ADMIN" && (changes.order !== undefined || changes.isVisible !== undefined)) {
    return { success: false, error: "Chỉ Admin có quyền thay đổi bố cục và trạng thái hiển thị." };
  }

  try {
    const page = await pageService.updateSectionByKey(slug, sectionId, changes, true);
    if (!page) return { success: false, error: "Không tìm thấy trang hoặc phần nội dung" };
    if (page.isPublished) await markPublicContentChanged();
    updateTag(PUBLIC_CONTENT_TAG);
    revalidatePagePaths(page.slug, page.id);
    return { success: true, data: page };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Không thể lưu nội dung." };
  }
}

/**
 * Server Action: Cập nhật nội dung Section trong trang
 */
export async function updateSectionAction(
  pageId: string,
  sectionId: string,
  input: UpdateSectionInput
): Promise<ApiResponse<PageEntity>> {
  const user = await getCmsUser();
  if (!user) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateSectionSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật section không hợp lệ",
    };
  }

  try {
    const { props, order, isVisible } = validation.data;
    if (user.role !== "ADMIN" && [order, isVisible, props?.order, props?.isVisible].some((value) => value !== undefined)) {
      return { success: false, error: "Chỉ Admin có quyền thay đổi bố cục và trạng thái hiển thị." };
    }
    const updated = await pageService.updateSection(pageId, sectionId, validation.data);
    if (!updated) return { success: false, error: "Không tìm thấy trang hoặc section" };

    await revalidatePageAndPublic(updated.slug, pageId);
    return {
      success: true,
      data: updated,
      message: "Cập nhật section thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi cập nhật section",
    };
  }
}

/**
 * Server Action: Sắp xếp lại thứ tự các Section
 */
export async function reorderSectionsAction(
  pageId: string,
  sectionIds: string[]
): Promise<ApiResponse<PageEntity>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  const validation = reorderSectionsSchema.safeParse({ sectionIds });
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu thứ tự không hợp lệ",
    };
  }

  try {
    const updated = await pageService.reorderSections(pageId, validation.data.sectionIds);
    if (!updated) return { success: false, error: "Không tìm thấy trang" };

    await revalidatePageAndPublic(updated.slug, pageId);
    return {
      success: true,
      data: updated,
      message: "Đã cập nhật thứ tự các khối thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi sắp xếp section",
    };
  }
}

/**
 * Server Action: Bật/Tắt hiển thị Section
 */
export async function toggleSectionVisibilityAction(
  pageId: string,
  sectionId: string,
  isVisible: boolean
): Promise<ApiResponse<PageEntity>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  try {
    const updated = await pageService.toggleSection(pageId, sectionId, isVisible);
    if (!updated) return { success: false, error: "Không tìm thấy trang hoặc section" };

    await revalidatePageAndPublic(updated.slug, pageId);
    return {
      success: true,
      data: updated,
      message: isVisible ? "Đã bật hiển thị section" : "Đã ẩn section",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi đổi trạng thái section",
    };
  }
}

/**
 * Server Action: Xóa Section khỏi trang
 */
export async function removeSectionAction(
  pageId: string,
  sectionId: string
): Promise<ApiResponse<PageEntity>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  try {
    const updated = await pageService.removeSection(pageId, sectionId);
    if (!updated) return { success: false, error: "Không tìm thấy trang hoặc section để xóa" };

    await revalidatePageAndPublic(updated.slug, pageId);
    return {
      success: true,
      data: updated,
      message: "Đã xóa section thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi xóa section",
    };
  }
}

/**
 * Server Action: Xóa trang CMS
 */
export async function deletePageAction(id: string): Promise<ApiResponse<null>> {
  if ((await getCmsUser())?.role !== "ADMIN") return { success: false, error: "Chỉ Admin có quyền thay đổi cấu trúc trang." };

  try {
    const page = await pageService.getPageById(id);
    const slug = page?.slug || id;
    const deleted = await pageService.deletePage(id);
    if (!deleted) return { success: false, error: "Không tìm thấy trang để xóa" };

    await revalidatePageAndPublic(slug, id);
    return {
      success: true,
      data: null,
      message: "Đã xóa trang thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Lỗi khi xóa trang",
    };
  }
}

