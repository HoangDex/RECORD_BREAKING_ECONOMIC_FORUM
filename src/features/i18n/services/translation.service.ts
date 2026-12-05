import type { ITranslationService, Locale, TranslateResponse } from "../types/i18n.types";
import { STATIC_VI_TO_EN_DICTIONARY } from "../data/dictionary.data";
import { EXACT_VI_TO_EN_GLOSSARY, PHRASE_REPLACEMENTS_VI_TO_EN } from "../data/glossary.data";
import { translateWithGoogle } from "../repositories/google-translation.repository";

const CACHE_LIMIT = 5000;
const CACHE_TTL = 24 * 60 * 60 * 1000;
const cache = new Map<string, { text: string; expiresAt: number }>();
const pending = new Map<string, Promise<string | null>>();
const phraseEntries = [...PHRASE_REPLACEMENTS_VI_TO_EN].sort(
  ([left], [right]) => right.length - left.length
);
const phrases = new Map(phraseEntries.map(([vi, en]) => [vi.toLocaleLowerCase("vi"), en]));
const phrasePattern = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${phraseEntries.map(([term]) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`,
  "giu"
);

function protectGlossary(text: string) {
  const terms: string[] = [];
  let marker = "HEFGLOSSARY";
  while (text.toUpperCase().includes(marker)) marker += "X";
  const masked = text.replace(phrasePattern, (match) => {
    terms.push(phrases.get(match.toLocaleLowerCase("vi")) ?? match);
    return `${marker}${terms.length}END`;
  });

  function restore(translation: string): string | null {
    const restored = new Set<number>();
    const result = translation.replace(
      new RegExp(`${marker}\\s*(\\d+)\\s*END`, "gi"),
      (match, number: string) => {
        const term = terms[Number(number) - 1];
        if (term === undefined) return match;
        restored.add(Number(number));
        return term;
      }
    );
    return restored.size === terms.length && !result.toUpperCase().includes(marker) ? result : null;
  }

  return { masked, restore };
}

function cacheTranslation(key: string, text: string): void {
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next();
    if (!oldest.done) cache.delete(oldest.value);
  }
  cache.set(key, { text, expiresAt: Date.now() + CACHE_TTL });
}

export class TranslationService implements ITranslationService {
  async translateBatch(
    texts: string[],
    source: Locale,
    target: Locale
  ): Promise<TranslateResponse> {
    if (source === target) return { translations: texts, cachedCount: texts.length };

    const prefix = `${source}:${target}:`;
    const useGlossary = source === "vi" && target === "en";
    const missing = new Map<string, (translation: string | null) => void>();
    let cachedCount = 0;

    const results = texts.map(async (raw) => {
      const text = raw.trim();
      const key = prefix + text;
      const exact = useGlossary
        ? Object.hasOwn(STATIC_VI_TO_EN_DICTIONARY, text)
          ? STATIC_VI_TO_EN_DICTIONARY[text]
          : Object.hasOwn(EXACT_VI_TO_EN_GLOSSARY, text)
            ? EXACT_VI_TO_EN_GLOSSARY[text]
            : undefined
        : undefined;
      const cached = cache.get(key);

      if (
        exact !== undefined ||
        !/\p{L}/u.test(text) ||
        (cached && cached.expiresAt > Date.now())
      ) {
        cachedCount++;
        return raw.replace(text, () => exact ?? cached?.text ?? text);
      }

      let work = pending.get(key);
      if (!work) {
        work = new Promise((resolve) => {
          missing.set(text, resolve);
        });
        pending.set(key, work);
      }

      const translated = await work;
      return translated === null ? null : raw.replace(text, () => translated);
    });

    if (missing.size) {
      const originals = [...missing.keys()];
      const protectedTexts = originals.map((text) => (useGlossary ? protectGlossary(text) : null));
      let translations: (string | null)[] = [];
      try {
        translations = await translateWithGoogle(
          originals.map((text, index) => protectedTexts[index]?.masked ?? text),
          source,
          target
        );
      } finally {
        originals.forEach((text, index) => {
          const key = prefix + text;
          const result = translations[index];
          const glossary = protectedTexts[index];
          const translated = result == null ? null : glossary ? glossary.restore(result) : result;
          if (translated !== null) cacheTranslation(key, translated);
          pending.delete(key);
          missing.get(text)?.(translated);
        });
      }
    }

    return { translations: await Promise.all(results), cachedCount };
  }
}

export const translationService = new TranslationService();
