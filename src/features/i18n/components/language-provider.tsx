"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { STATIC_VI_TO_EN_DICTIONARY } from "../data/dictionary.data";
import type { Locale } from "../types/i18n.types";
import { createTranslationStore, type TranslationStore } from "../hooks/translation-store";

const COOKIE_KEY = "hef_locale";
const localeListeners = new Set<() => void>();
let activeLocale: Locale | undefined;

function subscribeLocale(listener: () => void) {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function readLocale(): Locale {
  if (activeLocale) return activeLocale;
  const saved = document.cookie.split(/;\s*/).find((value) => value.startsWith(`${COOKIE_KEY}=`));
  if (saved) return saved === `${COOKIE_KEY}=en` ? "en" : "vi";
  try {
    return localStorage.getItem(COOKIE_KEY) === "en" ? "en" : "vi";
  } catch {
    return "vi";
  }
}

function getDefaultLocale(): Locale {
  return "vi";
}

interface LanguageContextValue {
  locale: Locale;
  toggleLocale: () => void;
  store: TranslationStore;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, readLocale, getDefaultLocale);
  const [store] = useState(createTranslationStore);

  useEffect(() => {
    document.documentElement.lang = locale;
    return () => {
      document.documentElement.lang = "vi";
    };
  }, [locale]);

  const toggleLocale = useCallback(() => {
    const next = readLocale() === "vi" ? "en" : "vi";
    activeLocale = next;
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_KEY}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    localeListeners.forEach((listener) => listener());
  }, []);

  const t = useCallback(
    (text: string) => {
      return locale === "en" && Object.hasOwn(STATIC_VI_TO_EN_DICTIONARY, text)
        ? STATIC_VI_TO_EN_DICTIONARY[text]
        : text;
    },
    [locale]
  );

  const context = useMemo(
    () => ({ locale, toggleLocale, store, t }),
    [locale, toggleLocale, store, t]
  );
  return <LanguageContext.Provider value={context}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
