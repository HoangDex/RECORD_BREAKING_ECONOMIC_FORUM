/**
 * LAYER 5A: SERVER ACTIONS CHO DANH MỤC DỮ LIỆU DÙNG CHUNG (MASTER DATA MUTATIONS)
 * Cung cấp đầy đủ CRUD Server Actions với revalidatePath đồng bộ sang cả CMS và Website công khai.
 */

"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-content-cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { newsEditorHtml } from "@/features/news/services/news-content";
import { revalidatePartnerLogos } from "@/features/partner-logos/revalidate-partner-logos";
import {
  createCategorySchema,
  updateCategorySchema,
  createProjectSchema,
  updateProjectSchema,
  createOrganizationSchema,
  updateOrganizationSchema,
  createNewsSchema,
  updateNewsSchema,
  createSpeakerSchema,
  updateSpeakerSchema,
  createAwardSchema,
  updateAwardSchema,
} from "../schemas/master-data.schema";
import { masterDataService } from "../services/master-data.service";
import type {
  MasterDataCategory,
  MasterDataAwardCategory,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  MasterDataProject,
  CreateProjectDTO,
  UpdateProjectDTO,
  MasterDataOrganization,
  CreateOrganizationDTO,
  UpdateOrganizationDTO,
  MasterDataNews,
  CreateNewsDTO,
  UpdateNewsDTO,
  MasterDataSpeaker,
  CreateSpeakerDTO,
  UpdateSpeakerDTO,
  MasterDataAward,
  CreateAwardDTO,
  UpdateAwardDTO,
} from "../types/master-data.types";
import type { ApiResponse } from "@/types";

function revalidateMasterData(reusedPages: string[] = []) {
  try {
    revalidatePublicContent();
    revalidatePath("/admin/data");
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/about");
    revalidatePath("/about/council");
    revalidatePath("/about/executive");
    revalidatePath("/forum");
    revalidatePath("/news");
    revalidatePath("/awards");
    if (reusedPages.includes("/projects")) revalidatePath("/projects/[slug]", "page");
    if (reusedPages.includes("/news")) revalidatePath("/news/[slug]", "page");
    if (reusedPages.includes("/forum")) revalidatePath("/forum/[slug]", "page");
    for (const page of reusedPages) {
      if (page && page.startsWith("/")) {
        revalidatePath(page);
      }
    }
  } catch (err) {
    console.warn("[revalidateMasterData] warning:", err);
  }
}

function catalogError(error: unknown, fallback: string): string {
  const code = typeof error === "object" && error && "code" in error ? error.code : undefined;
  if (code === "P2002") return "Thông tin định danh này đã tồn tại.";
  if (code === "P2003" || code === "P2014") return "Bản ghi đang được liên kết hoặc danh mục đã thay đổi. Kiểm tra các bản ghi liên quan.";
  if (code === "P2025" || code === "P2018") return "Bản ghi hoặc danh mục liên quan không còn tồn tại.";
  if (code === "P2021") return "Bảng dữ liệu chưa có trong cơ sở dữ liệu.";
  if (code) return fallback;
  return error instanceof Error ? error.message : fallback;
}

export async function saveProjectCategoryAction(id: string | null, input: CreateCategoryDTO) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createCategorySchema.safeParse(input);
  if (!validation.success) return { success: false, error: validation.error.issues[0]?.message };

  try {
    const category = id
      ? await masterDataService.updateProjectCategory(id, validation.data)
      : await masterDataService.createProjectCategory(validation.data);
    if (!category) return { success: false, error: "Không tìm thấy phân loại dự án." };
    revalidateMasterData(["/projects"]);
    return { success: true, data: category };
  } catch (error) {
    return { success: false, error: catalogError(error, "Không thể lưu phân loại dự án.") };
  }
}

export async function deleteProjectCategoryAction(id: string) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    if (!(await masterDataService.deleteProjectCategory(id))) {
      return { success: false, error: "Không tìm thấy phân loại dự án." };
    }
    revalidateMasterData(["/projects"]);
    return { success: true };
  } catch (error) {
    return { success: false, error: catalogError(error, "Không thể xóa phân loại dự án.") };
  }
}

export async function getNewsForEditingAction(id: string) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const news = await masterDataService.getNewsById(id, true);
    if (!news) return { success: false, error: "Không tìm thấy bài viết." };
    return { success: true, data: { ...news, editorHtml: newsEditorHtml(news.content ?? "") } };
  } catch (error) {
    return { success: false, error: catalogError(error, "Không thể tải nội dung bài viết.") };
  }
}

// ========================================================
// 1. PROJECTS (DỰ ÁN DI SẢN)
// ========================================================
export async function createProjectAction(
  input: CreateProjectDTO
): Promise<ApiResponse<MasterDataProject>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createProjectSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu dự án không hợp lệ",
    };
  }

  try {
    const project = await masterDataService.createProject(validation.data as CreateProjectDTO);
    revalidateMasterData(["/", "/projects"]);
    return {
      success: true,
      data: project,
      message: "Thêm mới dự án di sản thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm dự án"),
    };
  }
}

export async function updateProjectAction(
  id: string,
  input: UpdateProjectDTO
): Promise<ApiResponse<MasterDataProject>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateProjectSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật dự án không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateProject(id, validation.data as UpdateProjectDTO);
    if (!updated) return { success: false, error: "Không tìm thấy dự án" };

    revalidateMasterData(["/", "/projects"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật dự án di sản thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật dự án"),
    };
  }
}

export async function deleteProjectAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteProject(id);
    if (!deleted) return { success: false, error: "Không thể xóa dự án hoặc không tìm thấy" };

    revalidateMasterData(["/", "/projects"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa dự án di sản thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa dự án"),
    };
  }
}

// ========================================================
// 2. ORGANIZATIONS (ĐỐI TÁC & CƠ QUAN)
// ========================================================
export async function createOrganizationAction(
  input: CreateOrganizationDTO
): Promise<ApiResponse<MasterDataOrganization>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createOrganizationSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cơ quan/đối tác không hợp lệ",
    };
  }

  try {
    const org = await masterDataService.createOrganization(
      validation.data as CreateOrganizationDTO
    );
    revalidatePath("/admin/data");
    revalidatePartnerLogos();
    return {
      success: true,
      data: org,
      message: "Thêm mới cơ quan/đối tác thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm cơ quan/đối tác"),
    };
  }
}

export async function updateOrganizationAction(
  id: string,
  input: UpdateOrganizationDTO
): Promise<ApiResponse<MasterDataOrganization>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateOrganizationSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật đối tác không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateOrganization(
      id,
      validation.data as UpdateOrganizationDTO
    );
    if (!updated) return { success: false, error: "Không tìm thấy cơ quan/đối tác" };

    revalidatePath("/admin/data");
    revalidatePartnerLogos();
    return {
      success: true,
      data: updated,
      message: "Cập nhật cơ quan/đối tác thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật đối tác"),
    };
  }
}

export async function deleteOrganizationAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteOrganization(id);
    if (!deleted) return { success: false, error: "Không thể xóa đối tác hoặc không tìm thấy" };

    revalidatePath("/admin/data");
    revalidatePartnerLogos();
    return {
      success: true,
      data: null,
      message: "Đã xóa cơ quan/đối tác thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa đối tác"),
    };
  }
}

// ========================================================
// 3. NEWS (TIN TỨC & BÀI VIẾT)
// ========================================================
export async function createNewsAction(
  input: CreateNewsDTO
): Promise<ApiResponse<MasterDataNews>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createNewsSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu bài viết không hợp lệ",
    };
  }

  try {
    const news = await masterDataService.createNews(validation.data as CreateNewsDTO);
    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: news,
      message: "Thêm mới bài viết tin tức thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm bài viết"),
    };
  }
}

export async function updateNewsAction(
  id: string,
  input: UpdateNewsDTO
): Promise<ApiResponse<MasterDataNews>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateNewsSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật bài viết không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateNews(id, validation.data as UpdateNewsDTO);
    if (!updated) return { success: false, error: "Không tìm thấy bài viết" };

    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật bài viết thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật bài viết"),
    };
  }
}

export async function deleteNewsAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteNews(id);
    if (!deleted) return { success: false, error: "Không thể xóa bài viết hoặc không tìm thấy" };

    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa bài viết thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa bài viết"),
    };
  }
}

// ========================================================
// 4. SPEAKERS (DIỄN GIẢ & CHUYÊN GIA)
// ========================================================
export async function createSpeakerAction(
  input: CreateSpeakerDTO
): Promise<ApiResponse<MasterDataSpeaker>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createSpeakerSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu diễn giả không hợp lệ",
    };
  }

  try {
    const speaker = await masterDataService.createSpeaker(validation.data as CreateSpeakerDTO);
    revalidateMasterData(["/", "/forum", "/about"]);
    return {
      success: true,
      data: speaker,
      message: "Thêm mới diễn giả / chuyên gia thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm diễn giả"),
    };
  }
}

export async function updateSpeakerAction(
  id: string,
  input: UpdateSpeakerDTO
): Promise<ApiResponse<MasterDataSpeaker>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateSpeakerSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật diễn giả không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateSpeaker(
      id,
      validation.data as UpdateSpeakerDTO
    );
    if (!updated) return { success: false, error: "Không tìm thấy diễn giả" };

    revalidateMasterData(["/", "/forum", "/about"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật thông tin diễn giả thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật diễn giả"),
    };
  }
}

export async function deleteSpeakerAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteSpeaker(id);
    if (!deleted) return { success: false, error: "Không thể xóa diễn giả hoặc không tìm thấy" };

    revalidateMasterData(["/", "/forum", "/about"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa diễn giả thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa diễn giả"),
    };
  }
}

// ========================================================
// 5. AWARDS (GIẢI THƯỞNG & HẠNG MỤC)
// ========================================================
export async function createAwardAction(
  input: CreateAwardDTO
): Promise<ApiResponse<MasterDataAward>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createAwardSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu giải thưởng không hợp lệ",
    };
  }

  try {
    const award = await masterDataService.createAward(validation.data as CreateAwardDTO);
    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: award,
      message: "Thêm mới kỳ giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm giải thưởng"),
    };
  }
}

export async function updateAwardAction(
  id: string,
  input: UpdateAwardDTO
): Promise<ApiResponse<MasterDataAward>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateAwardSchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật giải thưởng không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateAward(id, validation.data as UpdateAwardDTO);
    if (!updated) return { success: false, error: "Không tìm thấy giải thưởng" };

    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật giải thưởng"),
    };
  }
}

export async function deleteAwardAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteAward(id);
    if (!deleted) return { success: false, error: "Không thể xóa giải thưởng hoặc không tìm thấy" };

    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa giải thưởng"),
    };
  }
}

// ========================================================
// 6. CATEGORIES (CHUYÊN MỤC TIN TỨC - CHỈ GỒM ID & NAME)
// ========================================================
export async function createCategoryAction(
  input: CreateCategoryDTO
): Promise<ApiResponse<MasterDataCategory>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createCategorySchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Tên danh mục không hợp lệ",
    };
  }

  try {
    const cat = await masterDataService.createCategory(validation.data);
    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: cat,
      message: "Thêm danh mục thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm danh mục"),
    };
  }
}

export async function updateCategoryAction(
  id: string,
  input: UpdateCategoryDTO
): Promise<ApiResponse<MasterDataCategory>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateCategorySchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật danh mục không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateCategory(id, validation.data);
    if (!updated) return { success: false, error: "Không tìm thấy danh mục" };

    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật danh mục thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật danh mục"),
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteCategory(id);
    if (!deleted) return { success: false, error: "Không tìm thấy danh mục để xóa" };

    revalidateMasterData(["/", "/news"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa danh mục thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa danh mục"),
    };
  }
}

// ========================================================
// 7. AWARD CATEGORIES (HẠNG MỤC GIẢI THƯỞNG - CHỈ GỒM ID & NAME)
// ========================================================
export async function createAwardCategoryAction(
  input: CreateCategoryDTO
): Promise<ApiResponse<MasterDataAwardCategory>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = createCategorySchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Tên hạng mục giải thưởng không hợp lệ",
    };
  }

  try {
    const cat = await masterDataService.createAwardCategory(validation.data);
    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: cat,
      message: "Thêm hạng mục giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi thêm hạng mục giải thưởng"),
    };
  }
}

export async function updateAwardCategoryAction(
  id: string,
  input: UpdateCategoryDTO
): Promise<ApiResponse<MasterDataAwardCategory>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  const validation = updateCategorySchema.safeParse(input);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0]?.message || "Dữ liệu cập nhật hạng mục không hợp lệ",
    };
  }

  try {
    const updated = await masterDataService.updateAwardCategory(id, validation.data);
    if (!updated) return { success: false, error: "Không tìm thấy hạng mục giải thưởng" };

    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: updated,
      message: "Cập nhật hạng mục giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi cập nhật hạng mục giải thưởng"),
    };
  }
}

export async function deleteAwardCategoryAction(id: string): Promise<ApiResponse<null>> {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS" };

  try {
    const deleted = await masterDataService.deleteAwardCategory(id);
    if (!deleted) return { success: false, error: "Không tìm thấy hạng mục giải thưởng để xóa" };

    revalidateMasterData(["/", "/awards"]);
    return {
      success: true,
      data: null,
      message: "Đã xóa hạng mục giải thưởng thành công",
    };
  } catch (error) {
    return {
      success: false,
      error: catalogError(error, "Lỗi khi xóa hạng mục giải thưởng"),
    };
  }
}
