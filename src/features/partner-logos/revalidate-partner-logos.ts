import { revalidatePath } from "next/cache";

export function revalidatePartnerLogos() {
  for (const path of ["/", "/about", "/forum", "/awards", "/projects", "/news", "/contact", "/admin/logos"]) {
    revalidatePath(path);
  }
  revalidatePath("/[slug]", "page");
  revalidatePath("/forum/[slug]", "page");
}
