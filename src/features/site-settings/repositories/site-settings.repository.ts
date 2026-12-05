import { prisma } from "@/lib/prisma";
import type { SiteSettings } from "../types/site-settings.types";

const settingsId = "public";

export const siteSettingsRepository = {
  async get(): Promise<unknown> {
    const record = await prisma.siteSetting.findUnique({ where: { id: settingsId } });
    return record?.data;
  },

  async save(data: SiteSettings): Promise<void> {
    await prisma.siteSetting.upsert({
      where: { id: settingsId },
      update: { data },
      create: { id: settingsId, data },
    });
  },
};
