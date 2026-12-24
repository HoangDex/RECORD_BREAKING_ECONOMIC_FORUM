import { siteConfig } from "@/config/site";
import type { SiteSettings } from "../types/site-settings.types";
import { defaultLogoScale, defaultSiteAppearance } from "./site-appearance";

export const defaultSiteSettings: SiteSettings = {
  updateToast: {
    enabled: true,
    title: "Nội dung đã cập nhật",
    message: "Trang đã tự làm mới với thông tin mới nhất.",
  },
  appearance: defaultSiteAppearance,
  brand: {
    title: siteConfig.name.toUpperCase(),
    subtitle: siteConfig.vietnameseName,
    shortName: siteConfig.shortName,
    iconUrl: "",
    logoUrl: "",
    logoMode: "wordmark",
    logoScale: defaultLogoScale,
    compactLogoScale: null,
    slogan: siteConfig.slogan,
  },
  metadata: { title: "", description: "", shareImage: "" },
  navigation: siteConfig.navItems,
  headerCta: { title: "Đăng ký tham dự", href: "/contact?loai=tham-du#contact-form" },
  footer: {
    description:
      "Cổng thông tin học thuật, đối thoại liên ngành và kết nối các nguồn lực phát huy giá trị di sản trong nền kinh tế đương đại.",
    address: "Hoàng thành Thăng Long, 19C Hoàng Diệu, Ba Đình, Hà Nội",
    email: "contact@heritageeconomy.vn",
    phone: "",
    copyright: `© 2026 ${siteConfig.vietnameseName} (${siteConfig.name}). Bản quyền thuộc về Ban Tổ chức.`,
    groups: [
      {
        title: "01. Giới Thiệu",
        links: [
          { title: "Về Diễn đàn & Tôn chỉ", href: "/about" },
          { title: "Tầm nhìn – Sứ mệnh – Giá trị", href: "/about#tam-nhin-su-menh" },
          { title: "Hội đồng Diễn đàn", href: "/about/council" },
          { title: "Ban Điều hành & Chuyên trách", href: "/about/executive" },
          { title: "Ban Tổ Chức & Cơ Quan Chủ Trì", href: "/about#partners" },
        ],
      },
      {
        title: "02. Khám Phá",
        links: [
          { title: "Kỳ Diễn đàn 2026 (Kế hoạch)", href: "/forum" },
          { title: "04 Phiên Nghị sự Chuyên đề", href: "/forum#cac-phien" },
          { title: "Timeline & Diễn giả Đầu ngành", href: "/forum#timeline" },
          { title: "Kỷ yếu ISBN & Báo cáo Nghiên cứu", href: "/forum#tai-lieu" },
          { title: "Danh mục 04 Nhóm Dự án Di sản", href: "/projects" },
          { title: "Tin tức & Góc nhìn Chuyên gia", href: "/news" },
        ],
      },
      {
        title: "03. Tham Gia",
        links: [
          { title: "Đăng ký tham dự Đại biểu", href: "/contact?loai=tham-du#contact-form" },
          { title: "Giải thưởng Phát triển Bền vững", href: "/contact?loai=giai-thuong#contact-form" },
          { title: "Nộp Hồ sơ Đề cử Giải thưởng", href: "/contact?loai=giai-thuong#contact-form" },
          { title: "Gửi Đề xuất Mô hình / Dự án", href: "/contact?loai=du-an#contact-form" },
          {
            title: "Đăng ký Diễn giả & Gửi Tham luận",
            href: "/contact?loai=dien-gia#contact-form",
          },
          { title: "Hợp tác Chiến lược & Tài trợ", href: "/contact?loai=hop-tac#contact-form" },
        ],
      },
      {
        title: "04. Liên Hệ & Pháp Lý",
        links: [
          { title: "Cổng Tiếp nhận Thông tin", href: "/contact#contact-form" },
          { title: "Báo chí & Truyền thông", href: "/contact?loai=truyen-thong#contact-form" },
          { title: "Chính sách Bảo vệ Dữ liệu Cá nhân", href: "/contact" },
          { title: "Quy định Bản quyền & Sử dụng Dữ liệu", href: "/contact" },
          { title: "Cổng Quản Trị CMS", href: "/admin" },
        ],
      },
    ],
  },
};
