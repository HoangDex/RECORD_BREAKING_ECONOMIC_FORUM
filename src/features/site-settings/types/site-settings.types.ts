import type { z } from "zod";
import type { siteSettingsSchema } from "../schemas/site-settings.schema";

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type SiteAppearance = SiteSettings["appearance"];
export type SiteLink = SiteSettings["navigation"][number];
