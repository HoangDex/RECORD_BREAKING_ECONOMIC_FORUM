/**
 * LAYER 2: VALIDATION SCHEMAS CHO MODULE LIÊN HỆ
 */

import { z } from "zod";

export const contactRequestSchema = z.object({
  type: z.string().trim().min(1).max(150).optional(),
  requestType: z.string().trim().min(1).max(150).optional(),
  fullName: z.string().trim().min(2, "Họ và tên tối thiểu 2 ký tự").max(150),
  organization: z.string().trim().min(2, "Vui lòng nhập tên đơn vị / tổ chức").max(200),
  position: z.string().trim().max(150).optional(),
  title: z.string().trim().max(150).optional(),
  email: z.string().trim().max(191).email("Địa chỉ email không hợp lệ"),
  phone: z.string().trim().min(8, "Số điện thoại không hợp lệ").max(40).regex(/^[+0-9(). -]+$/),
  message: z.string().trim().min(5, "Nội dung yêu cầu tối thiểu 5 ký tự").max(5000),
  consentDataPolicy: z.literal(true, "Vui lòng đồng ý với chính sách dữ liệu cá nhân"),
}).refine((data) => Boolean(data.requestType ?? data.type), "Vui lòng chọn nhóm yêu cầu");

export type ContactRequestInput = z.infer<typeof contactRequestSchema>;
