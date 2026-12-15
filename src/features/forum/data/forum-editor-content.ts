import type { ActionItem, CardItem } from "@/features/pages/types/page.types";
import { publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import type { ForumResource } from "../types/forum-edition.types";

export const defaultForumNotice = "Mốc ngày 18/11/2026 là kế hoạch công tác được trao đổi gần đây giữa các cơ quan thường trực. Ban Tổ Chức sẽ công bố thông cáo chính thức ngay sau khi hoàn tất thủ tục phê duyệt hành chính.";

export const defaultForumOverview = {
  title: "Không Gian Hội Tụ Tri Thức & Sáng Kiến Di Sản",
  description: "Các kỳ Diễn đàn Kinh tế Di sản là không gian hội tụ những góc nhìn nghiên cứu, kinh nghiệm thực tiễn và sáng kiến hợp tác nhằm nhận diện các cơ hội, thách thức và giải pháp phát triển từ nguồn lực di sản.",
};

export function forumHeroActions(actions?: ActionItem[]): [ActionItem, ActionItem, ActionItem] {
  const registration = actions ? { label: "", href: "" } : {
    label: "Đăng ký tham dự",
    href: "/contact?loai=tham-du#contact-form",
  };
  return [
    actions?.[0] ?? registration,
    actions?.[1] ?? { label: "Xem chương trình", href: "#timeline" },
    actions?.[2] ?? { label: "Tải tài liệu", href: "#tai-lieu" },
  ];
}

export const forumResourceCategories = [
  { value: "ky-yeu", label: "Kỷ yếu" },
  { value: "bao-cao", label: "Báo cáo" },
  { value: "tham-luan", label: "Tham luận" },
  { value: "chuong-trinh", label: "Chương trình" },
] as const;

export function forumResourceCategory(card: CardItem, index: number): ForumResource["category"] {
  return forumResourceCategories.find(({ value }) => value === card.category)?.value ??
    (index < 2 ? forumResourceCategories[index].value : "tham-luan");
}

export function forumDownloadUrl(value?: string) {
  const url = publicLinkSchema.safeParse(value);
  return url.success && !url.data.startsWith("#") ? url.data : "";
}
