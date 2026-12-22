import type { Prisma } from "@prisma/client";
import { prisma, sqlSchema } from "@/lib/prisma";
import type { CmsAccount, CmsRole } from "../types/auth";

const accountSelect = {
  id: true, name: true, email: true, role: true, passwordHash: true,
  disabledAt: true, createdAt: true, updatedAt: true,
} as const;

type AccountRow = Prisma.UserGetPayload<{ select: typeof accountSelect }>;
type AccountFields = { name: string; email: string; role: CmsRole };
type LockedAccount = Pick<AccountRow, "id" | "email" | "role" | "disabledAt" | "updatedAt">;

function publicAccount(row: AccountRow): CmsAccount {
  return {
    id: row.id, name: row.name, email: row.email, role: row.role,
    enabled: !row.disabledAt, hasPassword: Boolean(row.passwordHash),
    createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString(),
  };
}

async function lockAccounts(tx: Prisma.TransactionClient, actorId: string, targetId = actorId) {
  // Each change locks the acting admin and the target in the same order.
  const accounts = await tx.$queryRaw<LockedAccount[]>`
    SELECT id, email, role::text AS role, "disabledAt", "updatedAt" FROM ${sqlSchema}."users"
    WHERE id IN (${actorId}, ${targetId}) ORDER BY id FOR UPDATE
  `;
  const actor = accounts.find(({ id }) => id === actorId);
  if (actor?.role !== "ADMIN" || actor.disabledAt) return { error: "Chỉ Admin có quyền quản lý tài khoản." } as const;
  const target = accounts.find(({ id }) => id === targetId);
  if (!target) return { error: "Không tìm thấy tài khoản." } as const;
  return { target } as const;
}

export const cmsAccountsRepository = {
  async list(): Promise<CmsAccount[]> {
    const rows = await prisma.user.findMany({ select: accountSelect, orderBy: [{ role: "asc" }, { name: "asc" }] });
    return rows.map(publicAccount);
  },

  create(actorId: string, data: AccountFields & { passwordHash: string }) {
    return prisma.$transaction(async (tx) => {
      const access = await lockAccounts(tx, actorId);
      if (access.error) return { error: access.error };
      const account = await tx.user.create({ data, select: accountSelect });
      return { account: publicAccount(account) };
    });
  },

  update(actorId: string, targetId: string, data: AccountFields & { enabled: boolean; updatedAt: string; passwordHash?: string }) {
    return prisma.$transaction(async (tx) => {
      const access = await lockAccounts(tx, actorId, targetId);
      if (access.error) return { error: access.error };
      const { target } = access;
      if (target.updatedAt.toISOString() !== data.updatedAt) {
        return { error: "Tài khoản vừa được thay đổi. Tải lại danh sách rồi thử lại." };
      }
      if (targetId === actorId && (data.role !== "ADMIN" || !data.enabled)) {
        return { error: "Bạn cần giữ quyền Admin và trạng thái hoạt động cho tài khoản đang dùng." };
      }

      const wasEnabled = !target.disabledAt;
      const revokeSessions = Boolean(data.passwordHash) || target.email !== data.email
        || target.role !== data.role || wasEnabled !== data.enabled;
      const account = await tx.user.update({
        where: { id: targetId },
        data: {
          name: data.name, email: data.email, role: data.role, passwordHash: data.passwordHash,
          disabledAt: data.enabled ? null : target.disabledAt ?? new Date(),
          updatedAt: new Date(Math.max(Date.now(), target.updatedAt.getTime() + 1)),
        },
        select: accountSelect,
      });
      if (revokeSessions) await tx.cmsSession.deleteMany({ where: { userId: targetId } });
      return { account: publicAccount(account), reauthenticate: revokeSessions && targetId === actorId };
    });
  },
};
