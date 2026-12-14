import { revalidateTag, unstable_cache } from "next/cache";
import { cache } from "react";

export const PUBLIC_CONTENT_TAG = "public-content";
export const PUBLIC_BRAND_TAG = "public-brand";

function databaseCacheScope() {
  try {
    const url = new URL(process.env.DATABASE_URL ?? "");
    return [url.hostname, url.port, url.pathname, url.username].join("/");
  } catch {
    return "local";
  }
}

export function cachePublicRead<Args extends unknown[], Result>(
  key: string,
  read: (...args: Args) => Promise<Result>,
  tag = PUBLIC_CONTENT_TAG,
) {
  return cache(unstable_cache(read, ["public-content-v1", databaseCacheScope(), key], { tags: [tag], revalidate: 120 }));
}

export function revalidatePublicContent(tag = PUBLIC_CONTENT_TAG) {
  revalidateTag(tag, { expire: 0 });
}
