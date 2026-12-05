import type { StandardApiResponse } from "@/lib/api-response";
import {
  MAX_TRANSLATION_BATCH,
  MAX_TRANSLATION_ITEMS,
  MAX_TRANSLATION_TEXT,
} from "../schemas/translate.schema";
import type { TranslateResponse } from "../types/i18n.types";

const MAX_CACHE_ENTRIES = 4000;
const RETRY_DELAY = 15_000;

export function createTranslationStore() {
  const cache = new Map<string, string>();
  const failures = new Map<string, number>();
  const queue = new Set<string>();
  const inFlight = new Set<string>();
  const listeners = new Map<string, Set<() => void>>();
  const statusListeners = new Set<() => void>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;

  const notifyStatus = () => statusListeners.forEach((listener) => listener());

  async function flush() {
    timer = undefined;
    if (!queue.size) {
      notifyStatus();
      return;
    }
    running = true;

    try {
      while (queue.size) {
        const texts: string[] = [];
        let length = 0;
        for (const text of queue) {
          if (length + text.length > MAX_TRANSLATION_BATCH) break;
          queue.delete(text);
          if (!listeners.has(text)) continue;
          texts.push(text);
          inFlight.add(text);
          length += text.length;
          if (texts.length === MAX_TRANSLATION_ITEMS) break;
        }
        if (!texts.length) continue;

        const translations = await fetchTranslations(texts);
        texts.forEach((text, index) => {
          inFlight.delete(text);
          const translated = translations[index];
          if (typeof translated === "string" && translated.trim()) {
            failures.delete(text);
            if (cache.size >= MAX_CACHE_ENTRIES) {
              const oldest = cache.keys().next();
              if (!oldest.done) cache.delete(oldest.value);
            }
            cache.set(text, translated);
            listeners.get(text)?.forEach((listener) => listener());
          } else {
            failures.set(text, Date.now() + RETRY_DELAY);
          }
        });
        for (const [text, expiry] of failures) {
          if (expiry <= Date.now()) failures.delete(text);
        }
      }
    } finally {
      running = false;
      notifyStatus();
    }
  }

  return {
    get: (text: string) => cache.get(text),
    isPending: () => {
      if (queue.size) return true;
      return [...inFlight].some((text) => listeners.has(text));
    },
    subscribeStatus(listener: () => void) {
      statusListeners.add(listener);
      return () => {
        statusListeners.delete(listener);
      };
    },
    subscribe(text: string, listener: () => void) {
      const subscribers = listeners.get(text) ?? new Set();
      subscribers.add(listener);
      listeners.set(text, subscribers);

      if (
        text.length <= MAX_TRANSLATION_TEXT &&
        !cache.has(text) &&
        !inFlight.has(text) &&
        (failures.get(text) ?? 0) <= Date.now()
      ) {
        queue.add(text);
        if (timer === undefined && !running) timer = setTimeout(() => void flush(), 25);
        if (queue.size === 1) notifyStatus();
      }

      return () => {
        subscribers.delete(listener);
        if (subscribers.size === 0) {
          listeners.delete(text);
          queue.delete(text);
        }
      };
    },
  };
}

async function fetchTranslations(texts: string[]): Promise<TranslateResponse["translations"]> {
  const translations = await requestTranslations(texts);
  const missing = texts.flatMap((text, index) =>
    translations[index] == null ? [{ text, index }] : []
  );
  if (!missing.length || missing.length === texts.length) return translations;

  // Retry only the entries the provider could not translate in an otherwise successful batch.
  const retried = await requestTranslations(missing.map(({ text }) => text));
  for (const [offset, { index }] of missing.entries()) {
    translations[index] = retried[offset] ?? null;
  }
  return translations;
}

async function requestTranslations(texts: string[]): Promise<TranslateResponse["translations"]> {
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts, target: "en" }),
      signal: AbortSignal.timeout(45_000),
    });
    if (response.ok) {
      const { data } = (await response.json()) as StandardApiResponse<TranslateResponse>;
      if (Array.isArray(data?.translations) && data.translations.length === texts.length) {
        return data.translations;
      }
    }
  } catch {
    // Each text keeps its source value and can be retried on a subsequent visit.
  }
  return [];
}

export type TranslationStore = ReturnType<typeof createTranslationStore>;
