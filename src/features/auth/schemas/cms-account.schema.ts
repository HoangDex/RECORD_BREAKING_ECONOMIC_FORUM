import { z } from "zod";

const password = z.string().min(14, "Mật khẩu cần ít nhất 14 ký tự.").max(256, "Mật khẩu quá dài.");
const account = z.object({
  name: z.string().trim().min(1, "Nhập họ và tên.").max(150, "Họ và tên quá dài."),
  email: z.string().trim().toLowerCase().max(191).email("Địa chỉ email không hợp lệ."),
  role: z.enum(["ADMIN", "MANAGER"], { message: "Chọn quyền của tài khoản." }),
  confirmPassword: z.string().max(256),
});

const matchingPasswords = { message: "Mật khẩu nhập lại chưa khớp.", path: ["confirmPassword"] };

export const createCmsAccountSchema = account.extend({ password })
  .refine((value) => value.password === value.confirmPassword, matchingPasswords);

export const updateCmsAccountSchema = account.extend({
  password: z.union([z.literal(""), password]),
  enabled: z.boolean(),
  updatedAt: z.iso.datetime(),
}).refine((value) => value.password === value.confirmPassword, matchingPasswords);
