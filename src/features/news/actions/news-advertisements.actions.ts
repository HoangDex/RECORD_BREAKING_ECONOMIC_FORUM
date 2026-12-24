"use server";

import { revalidatePath } from "next/cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { prisma } from "@/lib/prisma";
import { revalidatePublicContent } from "@/lib/public-content-cache";
import { createAdvertisementSchema, updateAdvertisementSchema } from "../schemas/news-advertisements.schema";

async function refreshAdvertisements() {
  await revalidatePublicContent();
  revalidatePath("/admin/data");
  revalidatePath("/admin/data/news/[id]", "page");
  revalidatePath("/admin/data/news/new");
  revalidatePath("/news/[slug]", "page");
}

export async function saveAdvertisementAction(id: string | null, input: unknown) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };

  try {
    if (id) {
      const patch = updateAdvertisementSchema.safeParse(input);
      if (!patch.success) return { success: false, error: patch.error.issues[0]?.message };
      const current = await prisma.newsAdvertisement.findUnique({ where: { id } });
      if (!current) return { success: false, error: "Quảng cáo này không còn tồn tại." };

      const validated = createAdvertisementSchema.safeParse({ ...current, ...patch.data });
      if (!validated.success) return { success: false, error: validated.error.issues[0]?.message };
      const updated = await prisma.newsAdvertisement.updateMany({
        where: { id, updatedAt: current.updatedAt },
        data: patch.data,
      });
      if (!updated.count) return { success: false, error: "Quảng cáo vừa thay đổi. Tải lại danh mục và thử lại." };
    } else {
      const validated = createAdvertisementSchema.safeParse(input);
      if (!validated.success) return { success: false, error: validated.error.issues[0]?.message };
      await prisma.newsAdvertisement.create({ data: validated.data });
    }
  } catch {
    return { success: false, error: "Chưa lưu được quảng cáo. Hãy thử lại." };
  }

  await refreshAdvertisements();
  return { success: true };
}

export async function deleteAdvertisementAction(id: string) {
  if (!(await getCmsUser())) return { success: false, error: "Vui lòng đăng nhập vào CMS." };

  try {
    const removed = await prisma.newsAdvertisement.deleteMany({ where: { id } });
    if (!removed.count) return { success: false, error: "Quảng cáo này không còn tồn tại." };
  } catch {
    return { success: false, error: "Chưa xóa được quảng cáo. Hãy thử lại." };
  }

  await refreshAdvertisements();
  return { success: true };
}
