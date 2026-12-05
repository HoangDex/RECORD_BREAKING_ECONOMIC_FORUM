import { z } from "zod";

export const MAX_TRANSLATION_TEXT = 20_000;
export const MAX_TRANSLATION_ITEMS = 100;
export const MAX_TRANSLATION_BATCH = 30_000;

export const translateRequestSchema = z
  .object({
    texts: z.array(z.string().max(MAX_TRANSLATION_TEXT)).min(1).max(MAX_TRANSLATION_ITEMS),
    source: z.enum(["vi", "en"]).default("vi"),
    target: z.enum(["vi", "en"]),
  })
  .refine(
    ({ texts }) => texts.reduce((total, text) => total + text.length, 0) <= MAX_TRANSLATION_BATCH,
    {
      path: ["texts"],
      message: "Tổng độ dài nội dung vượt giới hạn dịch.",
    }
  );
