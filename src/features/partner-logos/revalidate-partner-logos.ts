import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/public-content-cache";

export async function revalidatePartnerLogos() {
  await revalidatePublicContent();
  for (const path of ["/", "/about", "/forum", "/awards", "/projects", "/news", "/contact", "/admin/logos"]) {
    revalidatePath(path);
  }
  revalidatePath("/[slug]", "page");
  revalidatePath("/forum/[slug]", "page");
}
