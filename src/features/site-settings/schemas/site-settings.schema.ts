import { z } from "zod";
import { correctRecordForumSpelling } from "@/config/site";
import { defaultSiteAppearance, hexColorPattern, siteFontKeys } from "../data/site-appearance";

export const publicLinkSchema = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    if (/^\/(?!\/)[^\\\s]*$/.test(value) || /^#[^\\\s]+$/.test(value)) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Dùng đường dẫn nội bộ hoặc URL HTTPS hợp lệ");

const title = z.string().trim().min(1).max(150).transform(correctRecordForumSpelling);
const siteLinkSchema = z.object({ title, href: publicLinkSchema, icon: z.string().max(100).optional() });
export const brandLogoUrlSchema = z.union([
  z.literal(""),
  publicLinkSchema.refine((value) => !value.startsWith("#")),
]);
const hexColor = z.string().trim().regex(hexColorPattern, "Chọn màu hoặc nhập mã màu gồm 6 ký tự sau dấu #").toLowerCase();
const font = z.union([
  z.enum(siteFontKeys),
  z.enum(["playfair", "georgia"]).transform(() => defaultSiteAppearance.headingFont),
]);
const appearanceSchema = z.object({
  primaryColor: hexColor.default(defaultSiteAppearance.primaryColor),
  accentColor: hexColor.default(defaultSiteAppearance.accentColor),
  backgroundColor: hexColor.default(defaultSiteAppearance.backgroundColor),
  surfaceColor: hexColor.default(defaultSiteAppearance.surfaceColor),
  textColor: hexColor.default(defaultSiteAppearance.textColor),
  bodyFont: font.default(defaultSiteAppearance.bodyFont),
  headingFont: font.default(defaultSiteAppearance.headingFont),
});

export const siteSettingsSchema = z.object({
  appearance: appearanceSchema.default(defaultSiteAppearance),
  brand: z.object({
    title,
    subtitle: title,
    logoUrl: brandLogoUrlSchema,
    logoMode: z.enum(["icon", "wordmark"]).default("icon"),
    slogan: z.string().trim().max(300),
  }),
  metadata: z.object({
    title: z.string().trim().max(100).transform(correctRecordForumSpelling).prefault(""),
    description: z.string().trim().max(300).transform(correctRecordForumSpelling).prefault(""),
    shareImage: brandLogoUrlSchema.default(""),
  }).prefault({}),
  navigation: z.array(siteLinkSchema).max(12),
  headerCta: siteLinkSchema.nullable(),
  footer: z.object({
    description: z.string().trim().max(700),
    address: z.string().trim().max(300),
    email: z.union([z.literal(""), z.string().trim().max(191).email()]),
    phone: z
      .string()
      .trim()
      .max(40)
      .regex(/^[+0-9(). -]*$/, "Số điện thoại không hợp lệ"),
    copyright: z.string().trim().max(400).transform(correctRecordForumSpelling),
    groups: z.array(z.object({ title, links: z.array(siteLinkSchema).max(12) })).max(6),
  }),
});
