import {
  Layout,
  Layers,
  Calendar,
  Award,
  FolderKanban,
  BookOpen,
  Network,
  Sparkles,
  Users,
  Compass,
  FileText,
  Clock,
  HelpCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";

import type { PageSection } from "../../types/page.types";

const sectionLabels: Record<string, Record<string, string>> = {
  home: {
    hero: "Đầu trang – Tên và lời giới thiệu diễn đàn",
    pillars: "Giới thiệu và các trụ cột",
    event: "Chương trình kỳ diễn đàn",
    showcase: "Giải thưởng và dự án tiêu biểu",
    news: "Tin tức nổi bật",
    partners: "Ban tổ chức và đối tác",
    cta: "Cuối trang – Các cách tham gia",
  },
  about: {
    banner: "Đầu trang – Giới thiệu diễn đàn",
    vision: "Tôn chỉ, tầm nhìn và sứ mệnh",
    council: "Hội đồng Diễn đàn",
    executive: "Ban Điều hành",
    partners: "Ban tổ chức và đơn vị chủ trì",
  },
  forum: {
    hero: "Đầu trang – Thông tin kỳ diễn đàn",
    sessions: "Các phiên nghị sự",
    timeline: "Lịch trình",
    speakers: "Diễn giả",
    resources: "Tài liệu và kỷ yếu",
    partners: "Đối tác và nhà tài trợ",
    faq: "Câu hỏi thường gặp",
  },
  awards: {
    hero: "Đầu trang – Giới thiệu giải thưởng",
    categories: "Hạng mục giải thưởng",
    criteria: "Tiêu chí và quy chế",
    process: "Các bước xét chọn",
    council: "Hội đồng thẩm định",
    nominees: "Tập thể và cá nhân được đề cử",
  },
  projects: {
    hero: "Đầu trang – Giới thiệu dự án",
    directory: "Danh sách dự án",
    cta: "Nút gửi đề xuất dự án",
  },
  news: {
    hero: "Đầu trang – Giới thiệu tin tức",
    featured: "Bài viết nổi bật",
    featured_news: "Bài viết nổi bật",
    filter: "Bộ lọc và danh sách bài viết",
    feed: "Danh sách bài viết",
  },
  contact: {
    hero: "Đầu trang – Lời giới thiệu",
    info: "Thông tin liên hệ",
    faq: "Câu hỏi thường gặp",
    form: "Biểu mẫu gửi yêu cầu",
  },
};

export function getPageSectionLabel(pageSlug: string, section: PageSection): string {
  const labels = sectionLabels[pageSlug === "trang-chu" ? "home" : pageSlug];
  const label = labels?.[section.id];
  if (label) return label;

  const title = section.title?.trim();
  return getSectionMeta(
    section.type,
    title && title.toLowerCase() !== section.id.toLowerCase() ? title : undefined,
  ).label;
}

export interface SectionMetaInfo {
  label: string;
  shortName: string;
  icon: LucideIcon;
  accent: string;
  badge: string;
}

/**
 * Trả về thông tin hiển thị (tên ngắn, icon, màu sắc) cho từng section key trong `Page.props`
 */
export function getSectionMeta(type: string, title?: string): SectionMetaInfo {
  switch (type) {
    case "hero":
    case "HOME_HERO":
    case "HERO":
      return {
        label: title || "Đầu trang",
        shortName: "Hero",
        icon: Layout,
        accent: "border-amber-500 text-amber-800 bg-amber-50",
        badge: "hero",
      };
    case "pillars":
    case "HOME_INTRO_PILLARS":
    case "PILLARS_5":
      return {
        label: title || "Giới thiệu và các trụ cột",
        shortName: "Pillars",
        icon: Layers,
        accent: "border-emerald-500 text-emerald-800 bg-emerald-50",
        badge: "pillars",
      };
    case "event":
    case "HOME_EVENT_HIGHLIGHT":
    case "EVENT_HIGHLIGHT":
      return {
        label: title || "Chương trình kỳ diễn đàn",
        shortName: "Event",
        icon: Calendar,
        accent: "border-brand-highlight text-brand-primary-text bg-background",
        badge: "event",
      };
    case "showcase":
    case "HOME_AWARDS_SHOWCASE":
    case "AWARDS_SHOWCASE":
      return {
        label: title || "Giải thưởng và dự án tiêu biểu",
        shortName: "Showcase",
        icon: Award,
        accent: "border-amber-600 text-amber-900 bg-amber-50",
        badge: "showcase",
      };
    case "directory":
    case "HOME_FEATURED_PROJECTS":
    case "PROJECT_GRID":
      return {
        label: title || "Danh sách dự án",
        shortName: "Directory",
        icon: FolderKanban,
        accent: "border-brand-highlight text-brand-accent-ink bg-brand-soft",
        badge: "directory",
      };
    case "news":
    case "feed":
    case "HOME_NEWS_FEED":
    case "NEWS_FEED":
      return {
        label: title || "Tin tức và bài viết",
        shortName: type === "feed" ? "Feed" : "News",
        icon: BookOpen,
        accent: "border-hef-gold text-brand-accent-ink bg-background",
        badge: type,
      };
    case "partners":
    case "HOME_PARTNERS_SLIDER":
    case "PARTNERS_SLIDER":
    case "ABOUT_PARTNERS":
      return {
        label: title || "Các đơn vị đối tác",
        shortName: "Partners",
        icon: Network,
        accent: "border-cyan-500 text-cyan-800 bg-cyan-50",
        badge: "partners",
      };
    case "cta":
    case "HOME_CONVERSION_CTA":
    case "CTA_BANNER":
      return {
        label: title || "Các cách tham gia",
        shortName: "CTA",
        icon: Sparkles,
        accent: "border-rose-500 text-rose-800 bg-rose-50",
        badge: "cta",
      };
    case "banner":
    case "ABOUT_BANNER":
      return {
        label: title || "Đầu trang – Giới thiệu",
        shortName: "Banner",
        icon: Layout,
        accent: "border-amber-500 text-amber-800 bg-amber-50",
        badge: "banner",
      };
    case "vision":
    case "ABOUT_VISION_MISSION":
      return {
        label: title || "Tôn chỉ và giá trị cốt lõi",
        shortName: "Vision",
        icon: Compass,
        accent: "border-emerald-600 text-emerald-900 bg-emerald-50",
        badge: "vision",
      };
    case "council":
    case "ABOUT_COUNCIL":
      return {
        label: title || "Hội đồng Diễn đàn",
        shortName: "Council",
        icon: Users,
        accent: "border-hef-jade text-brand-primary-text bg-brand-accent-light",
        badge: "council",
      };
    case "executive":
    case "ABOUT_EXECUTIVE":
      return {
        label: title || "Ban Điều hành",
        shortName: "Executive",
        icon: Users,
        accent: "border-hef-gold text-brand-primary-text bg-brand-accent-soft",
        badge: "executive",
      };
    case "sessions":
      return {
        label: title || "Các phiên nghị sự",
        shortName: "Sessions",
        icon: Calendar,
        accent: "border-emerald-600 text-emerald-900 bg-emerald-50",
        badge: "sessions",
      };
    case "timeline":
    case "TIMELINE":
      return {
        label: title || "Lịch trình",
        shortName: "Timeline",
        icon: Clock,
        accent: "border-amber-600 text-amber-900 bg-amber-50",
        badge: "timeline",
      };
    case "speakers":
    case "SPEAKERS_GRID":
      return {
        label: title || "Diễn giả",
        shortName: "Speakers",
        icon: Users,
        accent: "border-brand-highlight text-brand-accent-ink bg-brand-accent-light",
        badge: "speakers",
      };
    case "resources":
      return {
        label: title || "Tài liệu và kỷ yếu",
        shortName: "Resources",
        icon: FileText,
        accent: "border-teal-600 text-teal-900 bg-teal-50",
        badge: "resources",
      };
    case "faq":
      return {
        label: title || "Câu hỏi thường gặp",
        shortName: "FAQ",
        icon: HelpCircle,
        accent: "border-stone-500 text-stone-800 bg-stone-50",
        badge: "faq",
      };
    case "categories":
      return {
        label: title || "Hạng mục giải thưởng",
        shortName: "Categories",
        icon: Award,
        accent: "border-amber-600 text-amber-900 bg-amber-50",
        badge: "categories",
      };
    case "criteria":
      return {
        label: title || "Tiêu chí đánh giá",
        shortName: "Criteria",
        icon: Layers,
        accent: "border-emerald-600 text-emerald-900 bg-emerald-50",
        badge: "criteria",
      };
    case "nominees":
      return {
        label: title || "Tập thể và cá nhân được đề cử",
        shortName: "Đề cử",
        icon: Award,
        accent: "border-amber-600 text-amber-900 bg-amber-50",
        badge: "nominees",
      };
    case "process":
      return {
        label: title || "Các bước xét chọn",
        shortName: "Process",
        icon: Clock,
        accent: "border-hef-jade text-brand-primary-text bg-brand-accent-soft",
        badge: "process",
      };
    case "info":
      return {
        label: title || "Thông tin liên hệ",
        shortName: "Info",
        icon: Phone,
        accent: "border-emerald-600 text-emerald-900 bg-emerald-50",
        badge: "info",
      };
    case "form":
    case "CONTACT_FORM":
      return {
        label: title || "Biểu mẫu gửi yêu cầu",
        shortName: "Form",
        icon: FileText,
        accent: "border-amber-600 text-amber-900 bg-amber-50",
        badge: "form",
      };
    default:
      return {
        label: title || "Phần nội dung bổ sung",
        shortName: type,
        icon: FileText,
        accent: "border-stone-400 text-stone-800 bg-stone-50",
        badge: type,
      };
  }
}
