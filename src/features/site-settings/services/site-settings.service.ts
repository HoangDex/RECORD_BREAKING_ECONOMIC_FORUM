import { contactFormAnchor, contactRequestHref, getContactRequestType } from "@/features/contact/data/contact-request-types";
import { defaultSiteSettings } from "../data/default-site-settings";
import { siteSettingsRepository } from "../repositories/site-settings.repository";
import { siteSettingsSchema } from "../schemas/site-settings.schema";
import type { SiteSettings } from "../types/site-settings.types";

export const siteSettingsService = {
  async get(): Promise<SiteSettings> {
    const parsed = siteSettingsSchema.safeParse(
      await siteSettingsRepository.get().catch(() => null)
    );
    const settings = parsed.success ? parsed.data : defaultSiteSettings;
    return {
      ...settings,
      footer: {
        ...settings.footer,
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
  },

  async save(value: SiteSettings): Promise<void> {
    await siteSettingsRepository.save(value);
  },
};
