import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { apiError } from "@/lib/api-response";
import { cmsAuthRepository } from "../repositories/cms-auth.repository";
import { verifyCmsPassword } from "./password";

const cookieName = "hef_cms_session";
const lifetimeMs = 8 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isSessionToken(token: string | undefined): token is string {
  return typeof token === "string" && /^[a-zA-Z0-9_-]{43}$/.test(token);
}

export const getCmsUser = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!isSessionToken(token)) return null;
  return cmsAuthRepository.findSession(hashToken(token)).catch(() => null);
});

export async function cmsApiAccess(adminOnly = false) {
  const user = await getCmsUser();
  if (!user) return apiError("Vui lòng đăng nhập vào CMS", 401);
  if (adminOnly && user.role !== "ADMIN") return apiError("Bạn không có quyền quản trị", 403);
  return null;
}

export async function createCmsSession(email: string, password: string) {
  const account = await cmsAuthRepository.findAccount(email.trim().toLowerCase());
  const isValid = await verifyCmsPassword(password, account?.passwordHash);
  if (!account?.passwordHash || account.disabledAt || !isValid) return null;

  const { id, name, role, createdAt } = account;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + lifetimeMs);
  const cookieStore = await cookies();
  const previous = cookieStore.get(cookieName)?.value;
  const created = await cmsAuthRepository.createSession(
    hashToken(token),
    id,
    account.passwordHash,
    expiresAt,
    isSessionToken(previous) ? hashToken(previous) : undefined
  );
  if (!created) return null;
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return { id, email: account.email, name, role, createdAt };
}

export async function removeCmsSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (isSessionToken(token))
    await cmsAuthRepository.deleteSession(hashToken(token)).catch(() => {});
  cookieStore.delete(cookieName);
}
