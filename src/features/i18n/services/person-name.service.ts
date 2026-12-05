import type { Locale } from "../types/i18n.types";

const HONORIFICS: Record<string, string> = {
  "PGS.TS": "Assoc. Prof.",
  "GS.TS": "Prof.",
  PGS: "Assoc. Prof.",
  GS: "Prof.",
  TS: "Dr.",
  ThS: "",
  KTS: "Architect",
  Ông: "Mr.",
  Bà: "Ms.",
};

const HONORIFIC_PATTERN = /^(PGS\.\s*TS|GS\.\s*TS|PGS|GS|TS|ThS|KTS|Ông|Bà)\.?\s+(?=\S)/u;

const VIETNAMESE_FAMILY_NAMES = new Set(
  "bach bui cao chu dam dan dang dao dinh do doan dong duong giang ha ho hoang hua huynh kieu la lam le lu luc luong luu ly mac mai ngo nguyen ninh nong pham phan pho quach ta thai than thach to ton tong tran trieu trinh truong van vo vu vuong".split(
    " "
  )
);

function withoutVietnameseAccents(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
}

export function formatPersonName(name: string, locale: Locale): string {
  if (locale === "vi") return name;

  const normalized = name.trim().normalize("NFC");
  const honorific = normalized.match(HONORIFIC_PATTERN);
  const personalName = honorific ? normalized.slice(honorific[0].length) : normalized;
  const [firstWord = ""] = personalName.split(/\s+/);
  const familyName = withoutVietnameseAccents(firstWord).toLowerCase();
  const hasVietnameseFamilyName = VIETNAMESE_FAMILY_NAMES.has(familyName);
  // Shared accents alone cannot identify a Vietnamese name, for example José or André.
  const decomposed = personalName.normalize("NFD");
  const hasVietnameseLetters = /[đĐ]|[\u0306\u031B\u0309\u0323]|\u0302[\u0300\u0301\u0303]/u.test(
    decomposed
  );
  const displayName =
    hasVietnameseFamilyName || hasVietnameseLetters
      ? withoutVietnameseAccents(personalName)
      : personalName;
  const prefix = honorific ? HONORIFICS[honorific[1].replace(/\s+/g, "")] : "";
  return prefix ? `${prefix} ${displayName}` : displayName;
}
