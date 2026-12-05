"use client";

import { useLanguage } from "../components/language-provider";
import { EXACT_VI_TO_EN_GLOSSARY } from "../data/glossary.data";
import { formatPersonName } from "../services/person-name.service";
import { useTranslation } from "./use-translation";

const ORGANIZATION_PREFIX =
  /^(?:ban|báo|bộ|chuyên gia|cơ quan|đại diện|đại học|đài|đơn vị|hội|lãnh đạo|mạng lưới|nhóm|quỹ|sở|tạp chí|tập đoàn|trung tâm|ủy ban|uỷ ban|văn phòng|viện)\s/iu;
const ACCENTED_LETTER = /\p{M}|[đĐ]/u;

export function usePersonNames() {
  const locale = useLanguage()?.locale ?? "vi";
  const personName = (name: string) => formatPersonName(name, locale);
  const portraitAlt = (name: string, sourceAlt?: string) =>
    locale === "en" ? `Portrait of ${personName(name)}` : (sourceAlt ?? `Chân dung ${name}`);
  return { personName, portraitAlt };
}

export function useContributorName(name: string): string {
  const { personName } = usePersonNames();
  const source = name.normalize("NFC").trim();
  const isOrganization =
    Object.hasOwn(EXACT_VI_TO_EN_GLOSSARY, source) ||
    (ORGANIZATION_PREFIX.test(source) && ACCENTED_LETTER.test(source.normalize("NFD")));
  const translated = useTranslation(isOrganization ? name : undefined);
  return isOrganization ? translated : personName(name);
}

export function useOrganizationName(name: string): string {
  const source = name.trim().normalize("NFC");
  const needsTranslation =
    ACCENTED_LETTER.test(source.normalize("NFD")) || Object.hasOwn(EXACT_VI_TO_EN_GLOSSARY, source);
  return useTranslation(needsTranslation ? source : undefined) || name;
}
