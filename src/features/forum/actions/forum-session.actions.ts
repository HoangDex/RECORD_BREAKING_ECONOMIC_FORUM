"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-content-cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { HEF_2026_EDITION } from "../data/forum-fallback.data";
import { forumSessionRepository } from "../repositories/forum-session.repository";
import {
  createForumSessionSchema, updateForumSessionSchema,
  type CreateForumSessionInput, type UpdateForumSessionInput,
} from "../schemas/forum-session.schema";

function revalidateProgram() {
  revalidatePublicContent();
  revalidatePath("/admin/data");
  revalidatePath("/");
  revalidatePath("/forum");
  revalidatePath("/forum/[slug]", "page");
}

function sessionError(error: unknown) {
  if (typeof error === "object" && error && "code" in error) {
    if (error.code === "P2021") return "Bảng phiên chưa có trong cơ sở dữ liệu. Hãy chạy migration.";
    if (error.code === "P2018" || error.code === "P2025") return "Phiên hoặc diễn giả được chọn không còn tồn tại.";
  }
  return "Không thể cập nhật phiên diễn đàn.";
}

export async function createForumSessionAction(input: CreateForumSessionInput) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  const parsed = createForumSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  if (parsed.data.editionYear && Number(parsed.data.editionYear) !== HEF_2026_EDITION.year) {
    return { success: false, error: "Kỳ diễn đàn được chọn không còn tồn tại." };
  }

  try {
    await forumSessionRepository.create(parsed.data);
    revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}

export async function updateForumSessionAction(id: string, input: UpdateForumSessionInput) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  const parsed = updateForumSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  if (parsed.data.editionYear && Number(parsed.data.editionYear) !== HEF_2026_EDITION.year) {
    return { success: false, error: "Kỳ diễn đàn được chọn không còn tồn tại." };
  }

  try {
    await forumSessionRepository.update(id, parsed.data);
    revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}

export async function deleteForumSessionAction(id: string) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  try {
    if (!(await forumSessionRepository.delete(id))) return { success: false, error: "Không tìm thấy phiên." };
    revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}
