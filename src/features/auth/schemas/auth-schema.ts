import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().max(191).email({ message: "Địa chỉ email không hợp lệ" }),
  password: z.string().min(1, { message: "Nhập mật khẩu" }).max(256),
});

export type LoginInput = z.infer<typeof loginSchema>;
