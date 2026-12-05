"use client";

import { useLanguage } from "./language-provider";
import { useTranslation } from "../hooks/use-translation";

export function UiText({ children }: { children: string }) {
  const language = useLanguage();
  const source = children.trim();
  return children.replace(source, () => language?.t(source) ?? source);
}

export function TranslatedText({ children }: { children: string | null | undefined }) {
  return useTranslation(children);
}
