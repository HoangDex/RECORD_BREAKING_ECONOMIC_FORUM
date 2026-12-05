export type Locale = "vi" | "en";

export interface TranslateResponse {
  translations: (string | null)[];
  cachedCount: number;
}

export interface ITranslationService {
  translateBatch(texts: string[], source: Locale, target: Locale): Promise<TranslateResponse>;
}
