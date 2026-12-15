import { cachePublicRead, PUBLIC_BRAND_TAG } from "@/lib/public-content-cache";
import { replaceLegacySiteName } from "@/config/site";
import { contactFormAnchor, contactRequestHref, getContactRequestType } from "@/features/contact/data/contact-request-types";
import { defaultSiteSettings } from "../data/default-site-settings";
import { updateDefaultPalette } from "../data/site-appearance";
import { siteSettingsRepository } from "../repositories/site-settings.repository";
import { siteSettingsSchema } from "../schemas/site-settings.schema";
import type { SiteSettings } from "../types/site-settings.types";

const settingsVersion = 1;

export const siteSettingsService = {
  async getSnapshot(strict = true) {
    const record = await siteSettingsRepository.get().catch((error) => {
      if (strict) throw error;
      return null;
    });
    const stored = record?.data;
    const parsed = siteSettingsSchema.safeParse(stored);
    const settings = parsed.success ? parsed.data : defaultSiteSettings;
    const usesLegacyBrand = typeof stored !== "object" || !stored || !("settingsVersion" in stored);
    const value: SiteSettings = {
      ...settings,
      appearance: usesLegacyBrand ? updateDefaultPalette(settings.appearance) : settings.appearance,
      brand: usesLegacyBrand ? {
        ...settings.brand,
        title: /^heritage economy$/i.test(settings.brand.title)
          ? defaultSiteSettings.brand.title
          : replaceLegacySiteName(settings.brand.title),
        subtitle: replaceLegacySiteName(settings.brand.subtitle),
      } : settings.brand,
      footer: {
        ...settings.footer,
        copyright: replaceLegacySiteName(settings.footer.copyright),
        groups: settings.footer.groups.map((group) => {
          if (!group.title.toLowerCase().includes("tham gia")) return group;
          return {
            ...group,
            links: group.links.map((link) => {
              if (link.title === "Giải thưởng Phát triển Bền vững" && link.href === "/awards") {
                return { ...link, href: contactRequestHref("giai-thuong") };
              }
              if (!link.href.startsWith("/contact?")) return link;
              const url = new URL(link.href, "https://hef.vn");
              const type = getContactRequestType(url.searchParams.get("loai"));
              if (!type) return link;
              return { ...link, href: `${url.pathname}${url.search}#${contactFormAnchor}` };
            }),
          };
        }),
      },
    };
    return { settings: value, revision: record?.updatedAt.toISOString() ?? null };
  },

  async get(strict = false): Promise<SiteSettings> {
    return (await siteSettingsService.getSnapshot(strict)).settings;
  },

  async save(value: SiteSettings, revision: string | null) {
    return siteSettingsRepository.save({ ...value, settingsVersion }, revision);
  },
};

const readCachedSiteSettings = cachePublicRead("site-settings-v7", () => siteSettingsService.get(true), PUBLIC_BRAND_TAG);

export function getPublicSiteSettings() {
  return readCachedSiteSettings().catch(() => defaultSiteSettings);
}
