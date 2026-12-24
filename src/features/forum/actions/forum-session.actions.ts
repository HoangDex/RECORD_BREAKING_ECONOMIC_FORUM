"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-content-cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { defaultForumYear, forumCalendarYears, forumYearSchema } from "../data/forum-event-details";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { forumSessionRepository } from "../repositories/forum-session.repository";
import { updateLegacyForumSchedule } from "../data/forum-program";
import { formatTimelineDay } from "../data/forum-timeline";
import {
  createForumSessionSchema, updateForumSessionSchema, forumScheduleInputSchema,
  type CreateForumSessionInput, type UpdateForumSessionInput,
} from "../schemas/forum-session.schema";

async function revalidateProgram() {
  await revalidatePublicContent();
  revalidatePath("/admin/data");
  revalidatePath("/admin/pages/forum");
  revalidatePath("/");
  revalidatePath("/forum");
  revalidatePath("/forum/[slug]", "page");
}

async function hasEdition(year: number) {
  if (year === defaultForumYear) return true;
  const forum = await pageRepository.findBySlug("forum");
  return forumCalendarYears(forum?.props.hero?.forumCalendars).includes(year);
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
  try {
    if (parsed.data.editionYear && !(await hasEdition(Number(parsed.data.editionYear)))) {
      return { success: false, error: "Kỳ diễn đàn được chọn không còn tồn tại." };
    }
    await forumSessionRepository.create(parsed.data);
    await revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}

export async function updateForumSessionAction(id: string, input: UpdateForumSessionInput) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  const parsed = updateForumSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  try {
    if (parsed.data.editionYear && !(await hasEdition(Number(parsed.data.editionYear)))) {
      return { success: false, error: "Kỳ diễn đàn được chọn không còn tồn tại." };
    }
    await forumSessionRepository.update(id, parsed.data);
    await revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}

export async function saveForumSessionScheduleAction(input: unknown) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  const parsed = forumScheduleInputSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const { id, year, source, revision, date, start, end } = parsed.data;
  const timeRange = end ? `${start} – ${end}` : start;
  const outdated = "Phiên vừa thay đổi. Hãy tải lại danh sách trước khi lưu.";
  try {
    if (source === "catalog") {
      if (!(await forumSessionRepository.updateSchedule(id, year, revision, date, timeRange))) {
        return { success: false, error: outdated };
      }
    } else {
      if (year !== defaultForumYear) return { success: false, error: outdated };
      const page = await pageRepository.findBySlug("forum");
      if (!page || page.updatedAt !== revision) return { success: false, error: outdated };
      const key = page.props.sessions ? "sessions" : "FORUM_SESSIONS";
      const section = page.props[key];
      const patch = section && updateLegacyForumSchedule(section, id, formatTimelineDay(date), timeRange);
      if (!patch) return { success: false, error: "Không tìm thấy phiên đang chỉnh." };
      const saved = await pageRepository.updatePropsBySlug(page.slug, {
        ...page.props, [key]: { ...section, ...patch },
      }, revision);
      if (!saved) return { success: false, error: outdated };
    }
    await revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error && /vừa được chỉnh sửa/.test(error.message) ? outdated : sessionError(error) };
  }
}

export async function assignUnscheduledForumSessionAction(id: string, year: number) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  if (typeof id !== "string" || !id || !forumYearSchema.safeParse(year).success) {
    return { success: false, error: "Phiên hoặc kỳ diễn đàn không hợp lệ." };
  }

  try {
    if (!(await hasEdition(year))) return { success: false, error: "Kỳ diễn đàn đã thay đổi. Hãy tải lại trang." };
    if (!(await forumSessionRepository.assignUnscheduled(id, year))) {
      return { success: false, error: "Phiên đã được gắn kỳ hoặc không còn tồn tại." };
    }
    await revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}

export async function deleteForumSessionAction(id: string) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };
  try {
    if (!(await forumSessionRepository.delete(id))) return { success: false, error: "Không tìm thấy phiên." };
    await revalidateProgram();
    return { success: true };
  } catch (error) {
    return { success: false, error: sessionError(error) };
  }
}
