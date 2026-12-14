"use client";

import { correctRecordForumSpelling } from "@/config/site";
import { useLanguage } from "./language-provider";
import { useTranslation } from "../hooks/use-translation";

export function UiText({ children }: { children: string }) {
  const language = useLanguage();
  const text = correctRecordForumSpelling(children);
  const source = text.trim();
  return text.replace(source, () => language?.t(source) ?? source);
}

export function TranslatedText({ children }: { children: string | null | undefined }) {
  return useTranslation(correctRecordForumSpelling(children ?? ""));
}
