"use server";

import { getCmsUser } from "@/features/auth/services/cms-session";
import { partnerLogoGroupsSchema } from "./partner-logo-groups";
import { savePartnerLogoGroups } from "./partner-logos.service";
import { revalidatePartnerLogos } from "./revalidate-partner-logos";

export async function savePartnerLogoGroupsAction(input: unknown) {
  if (!(await getCmsUser()))
    return { success: false as const, error: "Vui lòng đăng nhập để quản lý logo." };
  const parsed = partnerLogoGroupsSchema.safeParse(input);
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0].message };
  try {
    await savePartnerLogoGroups(parsed.data);
  } catch {
    return { success: false as const, error: "Chưa lưu được nhóm logo. Hãy thử lại." };
  }
  await revalidatePartnerLogos();
  return { success: true as const, data: parsed.data };
}
