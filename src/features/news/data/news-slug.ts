import { generateSlug } from "@/lib/slug";

export function newsSlugFromTitle(title: string, occurrence = 1) {
  const suffix = occurrence === 1 ? "" : "-" + occurrence;
  const base = generateSlug(title) || "bai-viet";
  return base.slice(0, 255 - suffix.length).replace(/-+$/, "") + suffix;
}
