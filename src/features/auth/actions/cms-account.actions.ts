"use server";

import { revalidatePath } from "next/cache";
import type { CmsAccount } from "../types/auth";
import { cmsAccountsRepository } from "../repositories/cms-accounts.repository";
import { createCmsAccountSchema, updateCmsAccountSchema } from "../schemas/cms-account.schema";
import { getCmsUser, removeCmsSession } from "../services/cms-session";
import { hashCmsPassword } from "../services/password";

type AccountResult = { account: CmsAccount; reauthenticate?: boolean } | { error: string };

function accountError(error: unknown): AccountResult {
  if (typeof error === "object" && error && "code" in error && error.code === "P2002") {
    return { error: "Email này đã được dùng cho một tài khoản." };
  }
  return { error: "Chưa lưu được tài khoản. Hãy thử lại." };
}

export async function createCmsAccountAction(input: unknown): Promise<AccountResult> {
  const admin = await getCmsUser();
  if (admin?.role !== "ADMIN") return { error: "Chỉ Admin có quyền tạo tài khoản." };
  const parsed = createCmsAccountSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const { name, email, role, password } = parsed.data;
    const result = await cmsAccountsRepository.create(admin.id, { name, email, role, passwordHash: await hashCmsPassword(password) });
    if (!result.account) return { error: result.error };
    revalidatePath("/admin/accounts");
    return { account: result.account };
  } catch (error) {
    return accountError(error);
  }
}

export async function updateCmsAccountAction(id: string, input: unknown): Promise<AccountResult> {
  const admin = await getCmsUser();
  if (admin?.role !== "ADMIN") return { error: "Chỉ Admin có quyền quản lý tài khoản." };
  if (typeof id !== "string" || !id || id.length > 191) return { error: "Không tìm thấy tài khoản." };
  const parsed = updateCmsAccountSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const { name, email, role, enabled, password, updatedAt } = parsed.data;
    const result = await cmsAccountsRepository.update(admin.id, id, {
      name, email, role, enabled, updatedAt, passwordHash: password ? await hashCmsPassword(password) : undefined,
    });
    if (!result.account) return { error: result.error };
    if (result.reauthenticate) await removeCmsSession();
    revalidatePath("/admin/accounts");
    if (id === admin.id) revalidatePath("/admin", "layout");
    return { account: result.account, reauthenticate: result.reauthenticate };
  } catch (error) {
    return accountError(error);
  }
}
