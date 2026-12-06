export const siteConfig = {
  name: "Record Economic Forum",
  vietnameseName: "Diễn đàn Kinh tế Kỉ lục",
  slogan: "Di sản kiến tạo giá trị – Phát triển hướng tương lai",
  description:
    "Kết nối tri thức, nguồn lực và cộng đồng để nhận diện, bảo tồn và phát huy giá trị di sản trong nền kinh tế đương đại.",
  url: "http://localhost:3000",
  links: {
    github: "https://github.com/HoangDex/HERITAGE_ECONOMY_FORUM",
  },
  navItems: [
    { title: "Trang chủ", href: "/" },
    { title: "Giới thiệu", href: "/about" },
    { title: "Diễn đàn", href: "/forum" },
    { title: "Giải thưởng", href: "/awards" },
    { title: "Tin tức", href: "/news" },
    { title: "Dự án", href: "/projects" },
    { title: "Liên hệ", href: "/contact" },
  ],
};

export type SiteConfig = typeof siteConfig;

export function replaceLegacySiteName(value: string): string {
  const replaceName = (match: string, name: string) =>
    match === match.toUpperCase() ? name.toUpperCase() : name;

  return value
    .replace(/Diễn đàn Kinh tế Di sản(?: \(HEF\))?/gi, (match) =>
      replaceName(match, siteConfig.vietnameseName)
    )
    .replace(/Heritage Economy Forum(?: \(HEF\))?/gi, (match) =>
      replaceName(match, siteConfig.name)
    );
}
