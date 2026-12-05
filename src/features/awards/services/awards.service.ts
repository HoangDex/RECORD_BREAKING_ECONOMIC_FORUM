/**
 * LAYER 4: SERVICE CHO MODULE GIẢI THƯỞNG
 */

import type { PagePropsMap } from "@/features/pages/types/page.types";
import { awardsRepository } from "../repositories/awards.repository";
import type { AwardsPageData, IAwardsService } from "../types/awards.types";

export class AwardsService implements IAwardsService {
  async getAwardsPageData(props?: PagePropsMap): Promise<AwardsPageData> {
    return awardsRepository.getAwardsPageData(props);
  }
}

export const awardsService = new AwardsService();
