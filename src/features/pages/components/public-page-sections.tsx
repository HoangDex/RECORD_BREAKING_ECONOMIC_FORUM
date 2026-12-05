import { Fragment, type ReactNode } from "react";
import type { PageSection } from "../types/page.types";

export type PublicSectionLayout = Pick<PageSection, "id" | "order" | "isVisible">[];

export function PublicPageSections({
  sections,
  blocks,
  previewSection,
}: {
  sections?: PublicSectionLayout;
  blocks: Record<string, ReactNode>;
  previewSection?: string;
}) {
  if (previewSection) {
    const block = Object.hasOwn(blocks, previewSection) ? blocks[previewSection] : null;
    return block ? <div className="contents" data-cms-preview-block>{block}</div> : null;
  }

  if (!sections)
    return Object.entries(blocks).map(([id, block]) => <Fragment key={id}>{block}</Fragment>);

  const positions = new Map(sections.map((section) => [section.id, section]));
  return Object.entries(blocks)
    .map(([id, block], index) => ({ id, block, order: positions.get(id)?.order ?? index + 1 }))
    .filter(({ id }) => positions.get(id)?.isVisible !== false)
    .sort((first, second) => first.order - second.order)
    .map(({ id, block }) => <Fragment key={id}>{block}</Fragment>);
}
