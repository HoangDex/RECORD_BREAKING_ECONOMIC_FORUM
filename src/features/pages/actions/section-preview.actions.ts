"use server";

import { getCmsUser } from "@/features/auth/services/cms-session";
import { CmsPageContent } from "../components/cms-page-content";
import { validateSectionPropsContract } from "../schemas/contracts";
import { universalSectionPropsSchema } from "../schemas/page.schema";
import { pageService } from "../services/page.service";
import { pagePropsToSections, type UniversalSectionProps } from "../types/page.types";

export async function renderSectionPreview(pageId: string, sectionId: string, changes: unknown, fullPage = false) {
  if (!(await getCmsUser())) return { error: "Vui lòng đăng nhập lại để xem trước." };

  const page = await pageService.getPageById(pageId);
  if (!page?.sections.some(({ id }) => id === sectionId)) return { error: "Không tìm thấy khối nội dung." };

  const parsed = universalSectionPropsSchema.safeParse(changes);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Nội dung xem trước chưa hợp lệ." };

  const content = { ...parsed.data };
  delete content.order;
  delete content.isVisible;

  const contract = validateSectionPropsContract(page.slug, sectionId, content, true);
  const patch = contract.success ? (contract.data as UniversalSectionProps) : content;
  const props = { ...page.props, [sectionId]: { ...page.props[sectionId], ...patch } };
  const updated = { ...page, props, sections: pagePropsToSections(props) };

  return { content: await CmsPageContent({ page: updated, previewSection: fullPage ? undefined : sectionId, previewPage: fullPage }) };
}
