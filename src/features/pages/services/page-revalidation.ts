import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-content-cache";

const relatedPages = new Map([
  ["home", ["/", "/about", "/forum"]],
  ["trang-chu", ["/", "/about", "/forum"]],
  ["about", ["/about/council", "/about/executive"]],
  ["awards", ["/"]],
  ["forum", ["/"]],
  ["contact", ["/forum"]],
]);

export async function revalidatePageAndPublic(slug: string, pageId?: string) {
  await revalidatePublicContent();
  revalidatePagePaths(slug, pageId);
}

export function revalidatePagePaths(slug: string, pageId?: string) {
  revalidatePath("/admin/pages");
  if (pageId) revalidatePath(`/admin/pages/${pageId}`);
  revalidatePath(`/${slug}`);
  for (const pathname of relatedPages.get(slug) ?? []) revalidatePath(pathname);
  if (slug === "forum") revalidatePath("/forum/[slug]", "page");
}
