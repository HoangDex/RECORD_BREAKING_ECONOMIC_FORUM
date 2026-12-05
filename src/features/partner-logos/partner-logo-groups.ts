import type { PartnerLogoItem } from "@/components/common/partner-logo-card";
import { z } from "zod";

export const partnerLogoGroupsSchema = z
  .array(
    z.object({
      id: z.string().min(1),
      title: z.string().trim().min(1, "Nhập tên nhóm logo.").max(160),
      logoIds: z.array(z.string().min(1)).transform((ids) => [...new Set(ids)]),
      pages: z
        .array(z.string().min(1))
        .transform((pages) => [...new Set(pages.filter((slug) => slug !== "home"))]),
    })
  )
  .refine(
    (groups) => new Set(groups.map(({ id }) => id)).size === groups.length,
    "Có nhóm logo bị trùng. Hãy tải lại trang."
  );

export type PartnerLogoGroup = z.infer<typeof partnerLogoGroupsSchema>[number];
export type VisibleLogoGroup = { id: string; title: string; logos: PartnerLogoItem[] };

export function getVisibleLogoGroups(
  groups: readonly PartnerLogoGroup[],
  logos: readonly PartnerLogoItem[],
  page: string
): VisibleLogoGroup[] {
  const byId = new Map(logos.map((logo) => [logo.id, logo]));
  return groups.flatMap(({ id, title, logoIds, pages }) => {
    if (page !== "home" && !pages.includes(page)) return [];
    const selected = [...new Set(logoIds)].flatMap((logoId) => {
      const logo = byId.get(logoId);
      return logo ? [logo] : [];
    });
    return title.trim() && selected.length ? [{ id, title: title.trim(), logos: selected }] : [];
  });
}
