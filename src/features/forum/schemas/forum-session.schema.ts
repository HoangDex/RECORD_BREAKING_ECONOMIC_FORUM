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
export type CreateForumSessionInput = z.infer<typeof createForumSessionSchema>;
export type UpdateForumSessionInput = z.infer<typeof updateForumSessionSchema>;
