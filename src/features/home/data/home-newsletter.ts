import type { GroupItem } from "@/features/pages/types/page.types";

export const defaultHomeNewsletter = {
  badge: "BẢN TIN DIỄN ĐÀN & KỶ YẾU KHOA HỌC",
  title: "Đăng Ký Nhận Báo Cáo Nghiên Cứu Định Kỳ",
  description:
    "Cập nhật sớm nhất tài liệu diễn đàn, kết quả thẩm định giải thưởng và cơ hội hợp tác kinh tế di sản.",
  note: "Nhập địa chỉ email của bạn...",
  actions: [{ label: "Nhận tin", href: "/contact#newsletter", icon: "Send" }],
} satisfies GroupItem;

export function homeNewsletterContent(group?: GroupItem) {
  return {
    badge: group?.badge ?? defaultHomeNewsletter.badge,
    title: group?.title ?? defaultHomeNewsletter.title,
    description: group?.description ?? defaultHomeNewsletter.description,
    note: group?.note ?? defaultHomeNewsletter.note,
    action: group?.actions?.[0] ?? defaultHomeNewsletter.actions[0],
  };
}
