import { prisma, sqlSchema } from "@/lib/prisma";

const accountFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
} as const;

export const cmsAuthRepository = {
  findAccount(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: { ...accountFields, passwordHash: true, disabledAt: true },
    });
  },

  async createSession(tokenHash: string, userId: string, passwordHash: string, expiresAt: Date, previousHash?: string) {
    return prisma.$transaction(async (tx) => {
      // Coordinate login with account suspension and password changes.
      const [current] = await tx.$queryRaw<{ passwordHash: string | null; disabledAt: Date | null }[]>`
        SELECT "passwordHash", "disabledAt" FROM ${sqlSchema}."users" WHERE id = ${userId} FOR UPDATE
      `;
      if (!current || current.disabledAt || current.passwordHash !== passwordHash) return false;
      await tx.cmsSession.deleteMany({
        where: {
          OR: [
            { userId, expiresAt: { lte: new Date() } },
            ...(previousHash ? [{ tokenHash: previousHash }] : []),
          ],
        },
      });
      await tx.cmsSession.create({ data: { tokenHash, userId, expiresAt } });
      return true;
    });
  },

  async findSession(tokenHash: string) {
    const session = await prisma.cmsSession.findFirst({
      where: { tokenHash, expiresAt: { gt: new Date() }, user: { disabledAt: null } },
      select: { user: { select: accountFields } },
    });
    return session?.user ?? null;
  },

  async deleteSession(tokenHash: string) {
    await prisma.cmsSession.deleteMany({ where: { tokenHash } });
  },
};
