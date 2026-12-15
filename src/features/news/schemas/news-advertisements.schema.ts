import { z } from "zod";
import { brandLogoUrlSchema, publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { advertisementLayouts, articleAdvertisementLimit } from "../data/news-advertisements";

const advertisementFields = z.object({
  title: z.string().trim().min(1, "Nhập tiêu đề quảng cáo.").max(150),
  href: z.string().trim().pipe(z.union([publicLinkSchema, z.literal("")])),
  imageUrl: brandLogoUrlSchema,
  layout: z.enum(advertisementLayouts),
  visible: z.boolean(),
  isDefault: z.boolean(),
});

export const updateAdvertisementSchema = advertisementFields.partial();
export const createAdvertisementSchema = advertisementFields.extend({
  href: advertisementFields.shape.href.default(""),
  imageUrl: advertisementFields.shape.imageUrl.default(""),
  visible: advertisementFields.shape.visible.default(false),
  isDefault: advertisementFields.shape.isDefault.default(false),
}).refine((ad) => !ad.visible || Boolean(ad.href), {
  path: ["href"],
  message: "Nhập link đích để bật hiển thị quảng cáo.",
});

export const advertisementIdsSchema = z.array(z.string().regex(/^[a-z0-9][a-z0-9_-]{0,99}$/i))
  .max(articleAdvertisementLimit, "Mỗi bài có thể chọn tối đa 8 quảng cáo.")
  .refine((ids) => ids.length === new Set(ids).size, "Mỗi quảng cáo chỉ được chọn một lần.")
  .nullable().optional();
