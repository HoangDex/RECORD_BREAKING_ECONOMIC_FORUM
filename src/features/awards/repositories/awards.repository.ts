/**
 * LAYER 3: DATA ACCESS / REPOSITORY CHO MODULE GIẢI THƯỞNG
 * Đọc `page.props` theo cấu trúc 5 section: hero, categories, criteria, process, council.
 */

import type { PagePropsMap } from "@/features/pages/types/page.types";
import type { AwardsPageData, IAwardsRepository } from "../types/awards.types";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { selectVisibleItems } from "@/features/pages/data/visible-items";
import { publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { MOCK_AWARDS_DATA } from "../data/awards-fallback.data";
import { mapAwardsPropsToPageData } from "../data/awards-mapper";

export { MOCK_AWARDS_DATA, mapAwardsPropsToPageData };

export class AwardsRepository implements IAwardsRepository {
  async getAwardsPageData(override?: PagePropsMap): Promise<AwardsPageData> {
    try {
      const props = override ?? (await pageRepository.findBySlug("awards"))?.props;
      if (props) {
        const data = mapAwardsPropsToPageData(props);
        const selectedAward = props.hero?.awardId
          ? await masterDataRepository.getAwardById(props.hero.awardId)
          : null;
        if (selectedAward) {
          data.title = selectedAward.name;
          data.slogan = selectedAward.theme;
          const rules = publicLinkSchema.safeParse(selectedAward.rulesUrl);
          if (rules.success) {
            const rulesAction = {
              label: data.criteriaAction?.label ?? "Tải quy chế (PDF)",
              href: rules.data,
            };
            data.criteriaAction = rulesAction;
            data.heroActions = data.heroActions?.map((action, index) => index === 1 ? { ...action, href: rules.data } : action);
          }
        }
        const ids = props.categories?.ids;
        const icons = props.categories?.categoryIcons;
        const visibleIds = props.categories?.visibleIds;
        const selectedIds = visibleIds ?? ids ?? selectedAward?.categories.map(({ id }) => id);
        const pageCategories = data.categories.map((category) => ({ ...category, iconName: icons?.[category.id] || category.iconName }));
        if (!selectedIds?.length) {
          return { ...data, categories: selectedIds != null ? [] : pageCategories };
        }

        const categories = await masterDataRepository.getAwardCategoriesByIds(selectedIds);
        const catalogCategories = categories.map(({ id, name }, index) => {
            const display = data.categories.find((category) => category.id === id);
            return {
              id,
              title: name,
              order: index + 1,
              subtitle: display?.subtitle ?? "",
              description: display?.description ?? "",
              targetAudience: display?.targetAudience ?? "",
              iconName: icons?.[id] || display?.iconName || "Award",
            };
          });
        return {
          ...data,
          categories: visibleIds != null
            ? selectVisibleItems([...catalogCategories, ...pageCategories], visibleIds, ({ id }) => [id])
            : catalogCategories,
        };
      }
    } catch {
      // Fallback
    }
    return MOCK_AWARDS_DATA;
  }
}

export const awardsRepository = new AwardsRepository();
