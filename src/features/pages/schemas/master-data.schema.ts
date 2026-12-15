/**
 * LAYER 2: ZOD VALIDATION SCHEMAS CHO MASTER DATA CATALOGS
 * Xác thực dữ liệu đầu vào cho các thao tác Thêm / Sửa / Xóa danh mục dùng chung.
 * Các schema Category (Tin tức) và AwardCategory (Giải thưởng) chỉ gồm `id` và `name`.
 */

import { z } from "zod";
import { advertisementIdsSchema } from "@/features/news/schemas/news-advertisements.schema";

const optionalSlug = z.string().trim().max(255)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Tên trong đường dẫn chỉ gồm chữ thường, số và dấu gạch nối")
  .optional();
const recordDate = z.string().refine((value) => Number.isFinite(Date.parse(value)), "Ngày giờ không hợp lệ");
const categoryId = z.string().regex(/^[1-9][0-9]*$/, "Danh mục không hợp lệ");

// ==========================================
// 0. DANH MỤC (CATEGORY & AWARD CATEGORY - CHỈ GỒM ID & NAME)
// ==========================================
export const createCategorySchema = z.object({
  name: z
    .string()
    .min(2, "Tên danh mục tối thiểu 2 ký tự")
    .max(255, "Tên danh mục tối đa 255 ký tự")
    .trim(),
});

export const updateCategorySchema = createCategorySchema.partial();

// ==========================================
// 1. DỰ ÁN DI SẢN (PROJECTS)
// ==========================================
export const createProjectSchema = z.object({
  name: z.string().min(2, "Tên dự án tối thiểu 2 ký tự").max(255),
  slug: optionalSlug,
  location: z.string().min(2, "Địa phương tối thiểu 2 ký tự").max(150),
  categoryId: categoryId.optional(),
  category: z.string().min(2, "Phân loại dự án tối thiểu 2 ký tự").max(100),
  status: z.string().default("Đang vận hành"),
  description: z.string().optional(),
  annualRevenue: z.string().optional(),
  jobsCreated: z.coerce.number().int().min(0).max(2147483647).default(0),
  conservationFundShare: z.string().optional(),
  ownerOrg: z.string().optional(),
  websiteUrl: z.string().optional(),
  thumbnailUrl: z.string().optional(),
  highlights: z.array(z.string()).optional(),
  galleryUrls: z.array(z.string().max(255)).optional(),
  pageSlug: z.string().optional(),
  pageName: z.string().optional(),
  isFeatured: z.boolean().default(false),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  status: z.string().optional(),
  jobsCreated: z.coerce.number().int().min(0).max(2147483647).optional(),
  isFeatured: z.boolean().optional(),
});

// ==========================================
// 2. ĐỐI TÁC & CƠ QUAN (ORGANIZATIONS)
// ==========================================
export const createOrganizationSchema = z.object({
  name: z.string().min(2, "Tên cơ quan/đối tác tối thiểu 2 ký tự").max(255),
  shortName: z.string().optional(),
  category: z.enum(
    ["STEERING", "HOSTING", "ORGANIZING", "COMPANION", "STRATEGIC", "MEDIA"],
    {
      error: "Phân loại đối tác không hợp lệ",
    }
  ),
  logoUrl: z.string().max(255).default(""),
  websiteUrl: z.string().optional(),
  reusedPages: z
    .array(
      z.object({
        pageSlug: z.string(),
        pageName: z.string().optional(),
        roleLabel: z.string(),
      })
    )
    .optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial().extend({
  logoUrl: z.string().max(255).optional(),
});

// ==========================================
// 3. TIN TỨC & BÀI VIẾT (NEWS)
// ==========================================
export const createNewsSchema = z.object({
  advertisementIds: advertisementIdsSchema,
  slug: optionalSlug,
  title: z.string().trim().min(3, "Tiêu đề bài viết tối thiểu 3 ký tự").max(255),
  excerpt: z.string().min(5, "Tóm tắt bài viết tối thiểu 5 ký tự"),
  categoryId: z.coerce.number().int().positive().optional(),
  categoryName: z.string().default("Thời sự Di sản"),
  authorName: z.string().optional(),
  authorTitle: z.string().optional(),
  coverImageUrl: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("PUBLISHED"),
  readingTimeMinutes: z.coerce.number().int().positive().default(5),
  pageSlug: z.string().optional(),
  pageName: z.string().optional(),
  publishedAt: recordDate.optional(),
  content: z.string().max(200000, "Nội dung bài viết tối đa 200.000 ký tự").optional(),
});

export const updateNewsSchema = createNewsSchema.partial().extend({
  categoryName: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  readingTimeMinutes: z.coerce.number().int().positive().optional(),
});

// ==========================================
// 4. DIỄN GIẢ & CHUYÊN GIA (SPEAKERS)
// ==========================================
export const createSpeakerSchema = z.object({
  name: z.string().min(2, "Họ tên diễn giả tối thiểu 2 ký tự").max(150),
  slug: z.string().optional(),
  degree: z.string().optional(),
  title: z.string().min(2, "Chức vụ / Học hàm tối thiểu 2 ký tự").max(150),
  organization: z.string().min(2, "Đơn vị công tác tối thiểu 2 ký tự").max(255),
  avatarUrl: z.string().optional(),
  bio: z.string().optional(),
  reusedPages: z.array(z.string()).optional(),
});

export const updateSpeakerSchema = createSpeakerSchema.partial();

// ==========================================
// 5. GIẢI THƯỞNG & HẠNG MỤC (AWARDS - CATEGORY CHỈ CÓ NAME)
// ==========================================
export const createAwardSchema = z.object({
  year: z.coerce.number().int().min(2020).max(2050),
  name: z.string().min(3, "Tên giải thưởng tối thiểu 3 ký tự").max(255),
  theme: z.string().min(3, "Chủ đề giải thưởng tối thiểu 3 ký tự").max(255),
  nominationDeadline: recordDate,
  isOpen: z.boolean().default(true),
  rulesUrl: z.string().max(255).optional(),
  categoryIds: z.array(categoryId).optional(),
  categories: z
    .array(
      z.object({
        name: z.string().min(2, "Tên hạng mục tối thiểu 2 ký tự").max(255).trim(),
      })
    )
    .optional(),
  reusedPages: z.array(z.string()).optional(),
});

export const updateAwardSchema = createAwardSchema.partial().extend({
  isOpen: z.boolean().optional(),
});
