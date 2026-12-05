import { z } from "zod";
import { prisma, prismaService } from "../prisma/prisma.service";
import { hashCmsPassword } from "../features/auth/services/password";

const credentials = z.object({
  email: z.string().trim().toLowerCase().max(191).email(),
  password: z.string().min(10).max(256),
  name: z.string().trim().min(1).max(150).default("Quản trị viên HEF"),
});

async function provision() {
  const validated = credentials.safeParse({
    email: process.env.CMS_ADMIN_EMAIL,
    password: process.env.CMS_ADMIN_PASSWORD,
    name: process.env.CMS_ADMIN_NAME || undefined,
  });
  if (!validated.success) {
    throw new Error("Đặt CMS_ADMIN_EMAIL và CMS_ADMIN_PASSWORD (tối thiểu 14 ký tự).");
  }
  const { email, name, password } = validated.data;
  const passwordHash = await hashCmsPassword(password);
  await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.upsert({
        where: { email },
        update: { name, passwordHash, role: "ADMIN", disabledAt: null },
        create: { email, name, passwordHash, role: "ADMIN" },
        select: { id: true },
      });
      await tx.cmsSession.deleteMany({ where: { userId: user.id } });
    },
    { maxWait: 10_000, timeout: 10_000 },
  );
  console.log("Đã cấp tài khoản quản trị CMS.");
}

provision()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Không thể cấp tài khoản CMS.");
    process.exitCode = 1;
  })
  .finally(() => prismaService.disconnect());
