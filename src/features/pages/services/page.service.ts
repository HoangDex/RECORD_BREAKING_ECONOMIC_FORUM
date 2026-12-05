/**
 * LAYER 4: BUSINESS LOGIC / SERVICE LAYER (Page & Sections CMS)
 * Quản lý cấu trúc `props` JSON của từng Page theo từng section riêng biệt
 * và hỗ trợ API cập nhật từng section `/api/[namepage]/[section]`.
 */

import { pageRepository } from "../repositories/page.repository";
import { DEFAULT_HEF_PAGES } from "../data/default-pages.data";
import {
  sectionsToPageProps,
  type PageEntity,
  type CreatePageDTO,
  type UpdatePageDTO,
  type AddSectionDTO,
  type UpdateSectionDTO,
  type IPageRepository,
  type IPageService,
  type PageSection,
  type PagePropsMap,
  type UniversalSectionProps,
} from "../types/page.types";

export class PageService implements IPageService {
  constructor(private readonly repository: IPageRepository = pageRepository) {}

  async getAllPages(publishedOnly = false): Promise<PageEntity[]> {
    return this.repository.findAll(publishedOnly);
  }

  async getPageById(id: string): Promise<PageEntity | null> {
    if (!id) return null;
    return this.repository.findById(id);
  }

  async getPageBySlug(slug: string): Promise<PageEntity | null> {
    if (!slug) return null;
    return this.repository.findBySlug(slug);
  }

  async createPage(dto: CreatePageDTO): Promise<PageEntity> {
    const cleanSlug = dto.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return this.repository.create({
      ...dto,
      slug: cleanSlug,
    });
  }

  async updatePage(id: string, dto: UpdatePageDTO): Promise<PageEntity | null> {
    return this.repository.update(id, dto);
  }

  async deletePage(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  async getSectionByKey(slug: string, sectionKey: string): Promise<UniversalSectionProps | null> {
    if (!slug || !sectionKey) return null;
    return this.repository.getSectionByKey(slug.toLowerCase().trim(), sectionKey.trim());
  }

  async updateSectionByKey(
    slug: string,
    sectionKey: string,
    sectionProps: UniversalSectionProps,
    existingOnly = false
  ): Promise<PageEntity | null> {
    if (!slug || !sectionKey) return null;
    return this.repository.updateSectionByKey(
      slug.toLowerCase().trim(),
      sectionKey.trim(),
      sectionProps,
      existingOnly
    );
  }

  async addSection(pageId: string, sectionDto: AddSectionDTO): Promise<PageEntity | null> {
    const page = await this.repository.findById(pageId);
    if (!page) return null;

    const rawKey = (sectionDto.key || sectionDto.type || "section")
      .toLowerCase()
      .replace(/[^a-z]+/g, "");
    let sectionKey = rawKey || "section";
    while (Object.hasOwn(page.props, sectionKey)) sectionKey += "extra";

    const updatedProps: PagePropsMap = {
      ...page.props,
      [sectionKey]: {
        ...(sectionDto.props || {}),
        title: sectionDto.title || sectionDto.props?.title || sectionKey,
        subtitle: sectionDto.subtitle || sectionDto.props?.subtitle,
        order: sectionDto.order ?? (page.sections.at(-1)?.order ?? 0) + 1,
        isVisible: sectionDto.isVisible ?? true,
      },
    };

    return this.repository.updatePropsBySlug(page.slug, updatedProps, page.updatedAt);
  }

  async updateSection(
    pageId: string,
    sectionId: string,
    sectionDto: UpdateSectionDTO
  ): Promise<PageEntity | null> {
    const page = await this.repository.findById(pageId);
    if (!page) return null;

    const currentSection = page.sections.find(({ id }) => id === sectionId)?.props;
    if (!currentSection) return null;
    const nextSection: UniversalSectionProps = {
      ...(sectionDto.props || {}),
      ...(sectionDto.title !== undefined ? { title: sectionDto.title } : {}),
      ...(sectionDto.subtitle !== undefined ? { subtitle: sectionDto.subtitle } : {}),
      ...(sectionDto.isVisible !== undefined ? { isVisible: sectionDto.isVisible } : {}),
      ...(sectionDto.order !== undefined ? { order: sectionDto.order } : {}),
    };

    return this.repository.updateSectionByKey(page.slug, sectionId, nextSection, true);
  }

  async updateSections(pageId: string, sections: PageSection[]): Promise<PageEntity | null> {
    return this.repository.updateSections(pageId, sections);
  }

  async updateSectionsBySlug(slug: string, sections: PageSection[]): Promise<PageEntity | null> {
    return this.repository.updateSectionsBySlug(slug, sections);
  }

  async removeSection(pageId: string, sectionId: string): Promise<PageEntity | null> {
    const page = await this.repository.findById(pageId);
    if (!page) return null;

    const isBuiltIn = DEFAULT_HEF_PAGES.find(({ slug }) => slug === page.slug)?.sections.some(
      ({ id }) => id === sectionId
    );
    if (isBuiltIn) return this.updateSection(pageId, sectionId, { isVisible: false });
    const nextProps: PagePropsMap = { ...page.props };
    delete nextProps[sectionId];

    return this.repository.updatePropsBySlug(page.slug, nextProps, page.updatedAt);
  }

  async reorderSections(pageId: string, newOrderIds: string[]): Promise<PageEntity | null> {
    const page = await this.repository.findById(pageId);
    if (!page) return null;

    const sectionsById = new Map(page.sections.map((section) => [section.id, section]));
    const ids = new Set([...newOrderIds, ...sectionsById.keys()]);
    const ordered = [...ids]
      .flatMap((id) => sectionsById.get(id) ?? [])
      .map((section, index) => ({ ...section, order: index + 1 }));

    return this.repository.updatePropsBySlug(
      page.slug,
      sectionsToPageProps(ordered),
      page.updatedAt
    );
  }

  async toggleSection(
    pageId: string,
    sectionId: string,
    isVisible: boolean
  ): Promise<PageEntity | null> {
    return this.updateSection(pageId, sectionId, { isVisible });
  }
}

export const pageService = new PageService();
