"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useLanguage } from "../components/language-provider";
import { EXACT_VI_TO_EN_GLOSSARY } from "../data/glossary.data";

const emptySubscription = () => () => {};
const serverTranslation = () => undefined;
const serverPending = () => false;

export function useTranslation(text: string | null | undefined): string {
  const language = useLanguage();
  const original = text ?? "";
  const key = original.trim();
  const dictionary = language?.t(key);
  const glossary = Object.hasOwn(EXACT_VI_TO_EN_GLOSSARY, key)
    ? EXACT_VI_TO_EN_GLOSSARY[key]
    : undefined;
  const english = language?.locale === "en";
  const fixed = english ? (dictionary !== key ? dictionary : glossary) : undefined;
  const store = english && fixed === undefined && /\p{L}/u.test(key) ? language.store : undefined;
  const subscribe = useCallback(
    (listener: () => void) => store?.subscribe(key, listener) ?? emptySubscription(),
    [store, key]
  );
  const get = useCallback(() => store?.get(key), [store, key]);
  const translated = useSyncExternalStore(subscribe, get, serverTranslation);
  const result = fixed ?? translated;
  return result === undefined ? original : original.replace(key, () => result);
}

export function useTranslationPending(): boolean {
  const language = useLanguage();
  const store = language?.locale === "en" ? language.store : undefined;
  return useSyncExternalStore(
    store?.subscribeStatus ?? emptySubscription,
    store?.isPending ?? serverPending,
    serverPending
  );
}
