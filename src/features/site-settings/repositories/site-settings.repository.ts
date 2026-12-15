import { prisma } from "@/lib/prisma";
import type { SiteSettings } from "../types/site-settings.types";

const settingsId = "public";

export const siteSettingsRepository = {
  async get() {
    const record = await prisma.siteSetting.findUnique({ where: { id: settingsId } });
    return record;
  },

  async save(data: SiteSettings & { settingsVersion: number }, expectedRevision: string | null) {
    if (expectedRevision === null) {
      const revision = new Date();
      const created = await prisma.siteSetting.createMany({ data: { id: settingsId, data, updatedAt: revision }, skipDuplicates: true });
      return created.count === 1 ? revision.toISOString() : null;
    }

    const previous = new Date(expectedRevision);
    const revision = new Date(Math.max(Date.now(), previous.getTime() + 1));
    const updated = await prisma.siteSetting.updateMany({
      where: { id: settingsId, updatedAt: previous },
      data: { data, updatedAt: revision },
    });
    return updated.count === 1 ? revision.toISOString() : null;
  },
};
