import { cache } from "react";
import { homeService } from "@/features/home/services/home.service";
import { pageService } from "@/features/pages/services/page.service";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { prisma } from "@/lib/prisma";
import { partnerLogoGroupsSchema, type PartnerLogoGroup } from "./partner-logo-groups";

const settingsId = "partner-logos";
const sponsorCategories = new Set(["STRATEGIC", "MEDIA"]);

async function getDefaultLogoGroups(): Promise<PartnerLogoGroup[]> {
  const [homeLogos, about, forum] = await Promise.all([
    homeService.getPartners(),
    pageService.getPageBySlug("about"),
    pageService.getPageBySlug("forum"),
  ]);
  const [aboutLogos, forumLogos] = await Promise.all([
    about?.props.partners?.visibleIds == null
      ? null
      : homeService.getPartners(about.props.partners),
    forum?.props.partners?.visibleIds == null
      ? null
      : homeService.getPartners(forum.props.partners),
  ]);
  const organizers = aboutLogos?.filter(({ category }) => !sponsorCategories.has(category));
  const sponsors = forumLogos?.filter(({ category }) => sponsorCategories.has(category));

  return [
    {
      id: "organizers",
      title: "Ban Tổ Chức & Cơ Quan Chủ Trì",
      logoIds: [
        ...new Set(
          [
            ...homeLogos.filter(({ category }) => !sponsorCategories.has(category)),
            ...(organizers ?? []),
          ].map(({ id }) => id)
        ),
      ],
      pages:
        about?.props.partners?.isVisible === false || organizers?.length === 0 ? [] : ["about"],
    },
    {
      id: "sponsors",
      title: "Đơn Vị Tài Trợ & Đồng Hành",
      logoIds: [
        ...new Set(
          [
            ...homeLogos.filter(({ category }) => sponsorCategories.has(category)),
            ...(sponsors ?? []),
          ].map(({ id }) => id)
        ),
      ],
      pages: forum?.props.partners?.isVisible === false || sponsors?.length === 0 ? [] : ["forum"],
    },
  ];
}

export const getPartnerLogoSettings = cache(async (strict = false) => {
  const record = await prisma.siteSetting
    .findUnique({ where: { id: settingsId } })
    .catch((error) => {
      if (strict) throw error;
      return null;
    });
  const configured = record ? partnerLogoGroupsSchema.safeParse(record.data) : null;
  if (strict && configured && !configured.success) throw configured.error;
  const groups = configured?.success ? configured.data : await getDefaultLogoGroups();
  const organizations =
    groups.length || strict ? await masterDataRepository.getOrganizations(!strict) : [];
  const logos = organizations.map(({ id, name, shortName, logoUrl, websiteUrl }) => ({
    id,
    name,
    shortName: shortName ?? undefined,
    logoUrl,
    websiteUrl: websiteUrl ?? undefined,
  }));
  return { groups, logos };
});

export async function savePartnerLogoGroups(groups: PartnerLogoGroup[]) {
  await prisma.siteSetting.upsert({
    where: { id: settingsId },
    create: { id: settingsId, data: groups },
    update: { data: groups },
  });
}
