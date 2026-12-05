"use server";

import { loginSchema, type LoginInput } from "../schemas/auth-schema";
import type { ApiResponse } from "@/types";
import type { User } from "../types/auth";
import { redirect } from "next/navigation";
import { createCmsSession, removeCmsSession } from "../services/cms-session";

export async function loginAction(values: LoginInput): Promise<ApiResponse<User>> {
  const validated = loginSchema.safeParse(values);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message || "Dữ liệu không hợp lệ",
    };
  }

  try {
    const account = await createCmsSession(validated.data.email, validated.data.password);
    if (!account) return { success: false, error: "Email hoặc mật khẩu không chính xác" };
    return {
      success: true,
      data: {
        ...account,
        role: account.role === "ADMIN" ? "admin" : "manager",
        createdAt: account.createdAt.toISOString(),
      },
    };
  } catch {
    return { success: false, error: "CMS hiện không kết nối được cơ sở dữ liệu" };
  }
}

export async function logoutCmsAction(): Promise<void> {
  await removeCmsSession();
  redirect("/login");
}
