import type { Locale } from "../types/i18n.types";

const PROVIDER_URL = "https://translate.googleapis.com/translate_a/single";
const DELIMITER = "\n§§§\n";
const PROVIDER_BATCH_LENGTH = 2200;

async function requestTranslation(text: string, source: Locale, target: Locale): Promise<string> {
  const url = new URL(PROVIDER_URL);
  url.search = new URLSearchParams({
    client: "gtx",
    sl: source,
    tl: target,
    dt: "t",
    q: text,
  }).toString();

  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error("Translation provider unavailable");

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !Array.isArray(data[0]))
    throw new Error("Invalid translation response");

  const translation = data[0]
    .map((segment: unknown) =>
      Array.isArray(segment) && typeof segment[0] === "string" ? segment[0] : ""
    )
    .join("");
  if (!translation.trim()) throw new Error("Empty translation");
  return translation;
}

function partition<T>(items: T[], getLength: (item: T) => number, limit: number): T[][] {
  const batches: T[][] = [];
  let length = 0;
  let batch: T[] = [];

  for (const item of items) {
    const itemLength = getLength(item);
    if (batch.length && length + itemLength > limit) {
      batches.push(batch);
      batch = [];
      length = 0;
    }
    batch.push(item);
    length += itemLength;
  }
  if (batch.length) batches.push(batch);
  return batches;
}

function splitText(text: string): string[] {
  if (text.length <= PROVIDER_BATCH_LENGTH) return [text];

  // Split near word boundaries, keeping glossary tokens and Unicode characters intact.
  const words = text.match(/\S+\s*|\s+/gu) ?? [text];
  const pieces = words.flatMap((word) =>
    word.length > PROVIDER_BATCH_LENGTH
      ? partition(Array.from(word), (char) => char.length, PROVIDER_BATCH_LENGTH).map((part) =>
          part.join("")
        )
      : [word]
  );
  return partition(pieces, (piece) => piece.length, PROVIDER_BATCH_LENGTH).map((part) =>
    part.join("")
  );
}

async function translateGroup(
  items: string[],
  source: Locale,
  target: Locale
): Promise<(string | null)[]> {
  try {
    const result = await requestTranslation(items.join(DELIMITER), source, target);
    if (items.length === 1) return [result];
    const parts = result.split(/\s*§§§\s*/u);
    if (parts.length === items.length && parts.every((part) => part.trim())) return parts;

    // Retry in smaller groups if the provider altered the separator.
    const middle = Math.ceil(items.length / 2);
    return [
      ...(await translateGroup(items.slice(0, middle), source, target)),
      ...(await translateGroup(items.slice(middle), source, target)),
    ];
  } catch {
    return items.map(() => null);
  }
}

export async function translateWithGoogle(
  texts: string[],
  source: Locale,
  target: Locale
): Promise<(string | null)[]> {
  const entries = texts.map((text) => splitText(text));
  const batches = partition(
    entries.flat(),
    (text) => text.length + DELIMITER.length,
    PROVIDER_BATCH_LENGTH
  );
  const translations: (string | null)[] = [];

  for (let index = 0; index < batches.length; index += 4) {
    const results = await Promise.all(
      batches.slice(index, index + 4).map((batch) => translateGroup(batch, source, target))
    );
    translations.push(...results.flat());
  }

  let offset = 0;
  return entries.map((pieces) => {
    const translated = translations.slice(offset, offset + pieces.length);
    offset += pieces.length;
    return translated.every((piece) => piece !== null)
      ? translated.map((piece) => piece?.trim()).join(" ")
      : null;
  });
}
