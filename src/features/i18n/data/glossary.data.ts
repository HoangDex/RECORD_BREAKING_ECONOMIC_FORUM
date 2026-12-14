/**
 * TỪ ĐIỂN THUẬT NGỮ CHUYÊN NGÀNH DI SẢN & TÊN RIÊNG (GLOSSARY)
 * Đảm bảo các thuật ngữ học thuật và thương hiệu HEF được dịch chuẩn xác, nhất quán.
 */

const ORGANIZATION_NAMES: Record<string, string> = {
  "Bộ Văn hóa, Thể thao và Du lịch": "Ministry of Culture, Sports and Tourism",
  "Ủy ban Quốc gia UNESCO Việt Nam": "Vietnam National Commission for UNESCO",
  "Văn phòng UNESCO tại Hà Nội": "UNESCO Ha Noi Office",
  "Đại học Quốc gia Hà Nội": "Vietnam National University, Hanoi",
  "Ủy ban Nhân dân Thành phố Hà Nội": "Hanoi People's Committee",
  "Đài Truyền hình Việt Nam": "Vietnam Television",
  "Báo Nhân Dân": "Nhan Dan Newspaper",
  "Tập đoàn Sovico": "Sovico Group",
  "Tập đoàn Vingroup": "Vingroup",
  "Ngân hàng TMCP Ngoại thương Việt Nam":
    "Joint Stock Commercial Bank for Foreign Trade of Vietnam",
};

export const EXACT_VI_TO_EN_GLOSSARY: Record<string, string> = {
  ...ORGANIZATION_NAMES,
  "Diễn đàn Kinh tế Kỷ lục": "Record Economic Forum",

  // Thương hiệu & Tên tổ chức
  "Diễn đàn Kinh tế Di sản": "Heritage Economy Forum",
  "Diễn đàn Kinh tế Di sản (HEF)": "Heritage Economy Forum (HEF)",
  "Diễn đàn Kinh tế Di sản Việt Nam": "Vietnam Heritage Economy Forum",
  "Diễn đàn Kinh tế Di sản 2026": "Heritage Economy Forum 2026",
  "Di sản kiến tạo giá trị – Phát triển hướng tương lai":
    "Heritage Creating Value – Future-Oriented Development",
  "Hoàng thành Thăng Long": "Thang Long Imperial Citadel",
  "Quần thể Danh thắng Tràng An": "Trang An Scenic Landscape Complex",
  "Phố cổ Hội An": "Hoi An Ancient Town",
  "Cố đô Huế": "Hue Imperial City",
  "Làng gốm Bát Tràng": "Bat Trang Ceramic Village",
  "Làng Lụa Vạn Phúc": "Van Phuc Silk Village",

  // Cơ cấu tổ chức
  "Hội đồng Diễn đàn": "Forum Council",
  "Hội đồng Khoa học": "Scientific Council",
  "Ban Điều hành": "Executive Board",
  "Ban Tổ chức": "Organizing Committee",
  "Ban Thư ký": "Secretariat",
  "Cơ quan Chỉ đạo": "Steering Agency",
  "Cơ quan Chủ trì": "Host Organization",
  "Đơn vị Đồng hành": "Partner Organization",
  "Đơn vị Tài trợ & Đồng hành": "Sponsors & Partners",
  "Hội đồng Khoa học HEF": "HEF Scientific Council",
  "Ban Thư ký Diễn đàn": "Forum Secretariat",
  "Ban Thư ký Khoa học HEF": "HEF Scientific Secretariat",
  "Ban Truyền thông HEF": "HEF Communications Committee",
  "Ban Thư ký Giải thưởng": "Award Secretariat",
  "Bộ phận Đối ngoại & Truyền thông": "External Affairs & Communications Team",
  "Nhóm Dự án Công nghệ Di sản": "Heritage Technology Project Team",
  "Nhóm Truyền thông": "Communications Team",
  "Nhóm Dự án": "Project Team",
  BVHTTDL: "MOCST",
  "Bộ VHTTDL": "Ministry of Culture, Sports and Tourism",
  "UBND TP Hà Nội": "Hanoi People's Committee",

  // Học hàm, học vị và chức danh trên huy hiệu
  "GS.TS": "Prof., PhD",
  "PGS.TS": "Assoc. Prof., PhD",
  GS: "Professor",
  PGS: "Associate Professor",
  TS: "PhD",
  ThS: "Master’s degree",
  KTS: "Architect",
  "Cử nhân": "Bachelor’s degree",

  // Thuật ngữ chuyên ngành
  "Kinh tế Di sản": "Heritage Economy",
  "Kinh tế di sản": "Heritage Economy",
  "Bảo tồn thích ứng": "Adaptive Conservation",
  "Bảo tồn Thích ứng": "Adaptive Conservation",
  "Công nghiệp Văn hóa": "Cultural Industries",
  "Công nghiệp văn hóa": "Cultural Industries",
  "Giải thưởng Phát triển Bền vững Chủ động": "Proactive Sustainable Development Award",
  "Giải Thưởng Phát Triển Bền Vững Chủ Động": "Proactive Sustainable Development Award",
  "Hợp tác Công – Tư": "Public–Private Partnership",
  "Hợp tác công tư": "Public–Private Partnership",
  "Phiên Toàn Thể": "Plenary Session",
  "Phiên Chuyên Đề": "Thematic Session",
  "Đang vận hành": "Operational",
  "Mở rộng đầu tư": "Scaling Investment",
  "Đang mở đăng ký": "Registration Open",
  "Sắp diễn ra": "Upcoming",
  "Đang diễn ra": "Ongoing",
  "Đã kết thúc": "Concluded",
};

/**
 * Các cụm từ cần giữ nguyên hoặc thay thế chuẩn xác bên trong câu dài
 */
export const PHRASE_REPLACEMENTS_VI_TO_EN: Array<[string, string]> = [
  ...Object.entries(ORGANIZATION_NAMES),
  ["Diễn đàn Kinh tế Di sản Việt Nam", "Vietnam Heritage Economy Forum"],
  ["Diễn đàn Kinh tế Di sản", "Heritage Economy Forum"],
  ["Quần thể Danh thắng Tràng An", "Trang An Scenic Landscape Complex"],
  ["Phố cổ Hội An", "Hoi An Ancient Town"],
  ["Cố đô Huế", "Hue Imperial City"],
  ["Làng gốm Bát Tràng", "Bat Trang Ceramic Village"],
  ["Làng Lụa Vạn Phúc", "Van Phuc Silk Village"],
  ["Kinh tế Di sản", "Heritage Economy"],
  ["Bảo tồn thích ứng", "Adaptive Conservation"],
  ["Công nghiệp văn hóa", "Cultural Industries"],
  ["Hợp tác công tư", "Public–Private Partnership"],
  ["Hoàng thành Thăng Long", "Thang Long Imperial Citadel"],
  ["Phát triển Bền vững Chủ động", "Proactive Sustainable Development"],
  ["Hội đồng Diễn đàn", "Forum Council"],
  ["Hội đồng Khoa học", "Scientific Council"],
  ["Ban Thư ký", "Secretariat"],
  ["Ban Điều hành", "Executive Board"],
  ["Ban Tổ chức", "Organizing Committee"],
];
