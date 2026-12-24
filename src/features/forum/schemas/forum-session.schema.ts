import { z } from "zod";

export const createForumSessionSchema = z.object({
  title: z.string().trim().min(2, "Nhập tên phiên.").max(255),
  subTitle: z.string().trim().max(255).optional(),
  description: z.string().trim().max(10000).optional(),
  editionYear: z.string().regex(/^(|[0-9]{4})$/, "Chọn kỳ diễn đàn hợp lệ.").optional(),
  date: z.union([z.iso.date(), z.literal("")]).optional(),
  timeRange: z.string().trim().max(100).optional(),
  room: z.string().trim().max(255).optional(),
  speakerIds: z.array(z.string().regex(/^[1-9][0-9]{0,9}$/)).max(100).optional(),
});

export const updateForumSessionSchema = createForumSessionSchema.partial();

const sessionClock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Chọn giờ hợp lệ.");
export const forumScheduleInputSchema = z.object({
  id: z.string().min(1).max(200),
  year: z.number().int().min(2000).max(2100),
  source: z.enum(["catalog", "page"]),
  revision: z.iso.datetime(),
  date: z.iso.date(),
  start: sessionClock,
  end: z.union([sessionClock, z.literal("")]),
}).refine(({ start, end }) => !end || end > start, {
  path: ["end"],
  message: "Giờ kết thúc phải sau giờ bắt đầu.",
});
export type CreateForumSessionInput = z.infer<typeof createForumSessionSchema>;
export type UpdateForumSessionInput = z.infer<typeof updateForumSessionSchema>;
