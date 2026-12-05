export const contactRequestLabels = {
  "tham-du": "Đăng ký tham dự Đại biểu",
  "hop-tac": "Hợp tác Chiến lược & Phát triển",
  "tai-tro": "Tài trợ & Đồng hành Diễn đàn",
  "du-an": "Đề xuất Dự án / Mô hình Di sản",
  "giai-thuong": "Giải thưởng Phát triển Bền vững",
  "dien-gia": "Đăng ký Diễn giả & Gửi Tham luận",
  "truyen-thong": "Báo chí & Truyền thông",
} as const;

export type ContactRequestType = keyof typeof contactRequestLabels;
export const contactFormAnchor = "contact-form";
export const contactRequestEvent = "hef:contact-request";

export const defaultContactRequestOptions = [
  ...Object.values(contactRequestLabels),
  "Yêu cầu / Ý kiến khác",
];

const requestAliases: Record<ContactRequestType, string[]> = {
  "tham-du": ["tham du", "dai bieu", "delegate registration"],
  "hop-tac": ["hop tac", "strategic partnership"],
  "tai-tro": ["tai tro", "sponsorship"],
  "du-an": ["du an", "mo hinh", "project proposal"],
  "giai-thuong": ["giai thuong", "de cu", "award nomination"],
  "dien-gia": ["dien gia", "tham luan", "speaker registration"],
  "truyen-thong": ["truyen thong", "bao chi", "press", "media"],
};

function normalizeLabel(label: string) {
  return label.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
}

export function getContactRequestType(value: string | null): ContactRequestType | undefined {
  return value && Object.hasOwn(contactRequestLabels, value) ? value as ContactRequestType : undefined;
}

export function findContactRequestOption(options: readonly string[], key: string | null) {
  const type = getContactRequestType(key);
  if (!type) {
    const query = normalizeLabel(key ?? "");
    return query ? options.find((option) => normalizeLabel(option).includes(query)) : undefined;
  }

  return options.find((option) => normalizeLabel(option) === normalizeLabel(contactRequestLabels[type])) ??
    options.find((option) => requestAliases[type].some((alias) => normalizeLabel(option).includes(alias)));
}

export function contactRequestHref(type: ContactRequestType) {
  return `/contact?loai=${type}#${contactFormAnchor}`;
}
