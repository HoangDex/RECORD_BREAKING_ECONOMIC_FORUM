/**
 * LAYER 3: REPOSITORY / DATA ACCESS LAYER (Page & Sections)
 * Thao tác với bảng `pages` qua Prisma 7 Client và quản lý cấu trúc `props` JSON chia theo từng section.
 */

import { prisma } from "@/lib/prisma";
import { seoPropsSchema } from "../schemas/page.schema";
import {
  pagePropsToSections,
  sectionsToPageProps,
  type PageEntity,
  type CreatePageDTO,
  type UpdatePageDTO,
  type IPageRepository,
  type PageSection,
  type PagePropsMap,
  type UniversalSectionProps,
} from "../types/page.types";
import { DEFAULT_HEF_PAGES } from "../data/default-pages.data";

export { DEFAULT_HEF_PAGES };

export class PageRepository implements IPageRepository {
  private readonly inMemoryPages: PageEntity[] = DEFAULT_HEF_PAGES.map((p) => ({
    ...p,
    props: { ...p.props },
    sections: pagePropsToSections(p.props),
    updatedAt: undefined,
  }));

  private normalizeProps(rawProps: unknown, slug: string): PagePropsMap {
    const defaultPage = DEFAULT_HEF_PAGES.find((p) => p.slug === slug);
    const defaultProps = defaultPage?.props || {};

    // Nếu rawProps là object hợp lệ (theo cấu trúc mới: { hero: {...}, pillars: {...}, ... })
    if (rawProps && typeof rawProps === "object" && !Array.isArray(rawProps)) {
      return rawProps as PagePropsMap;
    }

    // Nếu rawProps trong DB cũ là mảng sections: chuyển đổi sang PagePropsMap
    if (Array.isArray(rawProps)) {
      return sectionsToPageProps(rawProps as PageSection[]);
    }

    return { ...defaultProps };
  }

  private mapToEntity(item: {
    id: string;
    slug: string;
    name: string;
    props: unknown;
    title?: string | null;
    description?: string | null;
    seoProps?: unknown;
    sortOrder?: number | null;
    isPublished: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }): PageEntity {
    const defaultPage = DEFAULT_HEF_PAGES.find((p) => p.slug === item.slug);
    const resolvedProps = this.normalizeProps(item.props, item.slug);
    if (item.slug === "forum" && !resolvedProps.partners && defaultPage?.props.partners) {
      resolvedProps.partners = defaultPage.props.partners;
    }
    const resolvedSections = pagePropsToSections(resolvedProps);
    const firstSection = Object.values(resolvedProps)[0];
    const seo = seoPropsSchema.safeParse(item.seoProps);

    return {
      id: item.id,
      slug: item.slug,
      name: item.name,
      props: resolvedProps,
      isPublished: item.isPublished,
      title: item.title ?? (defaultPage?.title || firstSection?.title || item.name),
      description:
        item.description ??
        (defaultPage?.description || firstSection?.description || firstSection?.quote),
      seoProps: seo.success ? seo.data : defaultPage?.seoProps,
      sections: resolvedSections,
      order: item.sortOrder ?? defaultPage?.order ?? 1,
      publishedAt: item.createdAt?.toISOString() || defaultPage?.publishedAt,
      createdAt: item.createdAt?.toISOString(),
      updatedAt: item.updatedAt?.toISOString(),
    };
  }

  async findAll(publishedOnly = false): Promise<PageEntity[]> {
    try {
      const pages = await prisma.page.findMany({
        where: publishedOnly ? { isPublished: true } : undefined,
        orderBy: { createdAt: "asc" },
      });
      return pages.map((p) => this.mapToEntity(p)).sort((a, b) => a.order - b.order);
    } catch {
      // Fallback in-memory
    }

    if (publishedOnly) {
      return this.inMemoryPages.filter((p) => p.isPublished);
    }
    return this.inMemoryPages;
  }

  async findById(id: string): Promise<PageEntity | null> {
    try {
      const page = await prisma.page.findUnique({ where: { id } });
      if (page) return this.mapToEntity(page);
      const pageBySlug = await prisma.page.findUnique({ where: { slug: id } });
      return pageBySlug ? this.mapToEntity(pageBySlug) : null;
    } catch {
      // Fallback
    }

    const mock = this.inMemoryPages.find((p) => p.id === id || p.slug === id);
    return mock || null;
  }

  async findBySlug(slug: string): Promise<PageEntity | null> {
    try {
      const page = await prisma.page.findUnique({ where: { slug } });
      return page ? this.mapToEntity(page) : null;
    } catch {
      // Fallback
    }

    const mock = this.inMemoryPages.find((p) => p.slug === slug || p.id === slug);
    return mock || null;
  }

  async create(data: CreatePageDTO): Promise<PageEntity> {
    const initialProps: PagePropsMap =
      data.props ||
      (data.sections && data.sections.length > 0 ? sectionsToPageProps(data.sections) : {});

    const page = await prisma.page.create({
      data: {
        slug: data.slug,
        name: data.name,
        title: data.title,
        description: data.description,
        props: sectionsToPageProps(pagePropsToSections(initialProps)) as object,
        seoProps: data.seoProps as object | undefined,
        sortOrder: data.order,
        isPublished: data.isPublished ?? false,
      },
    });
    return this.mapToEntity(page);
  }

  async update(id: string, data: UpdatePageDTO): Promise<PageEntity | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const nextProps =
      data.props ?? (data.sections ? sectionsToPageProps(data.sections) : undefined);
    const props =
      nextProps === undefined
        ? undefined
        : (sectionsToPageProps(pagePropsToSections(nextProps)) as object);
    const update = {
      name: data.name,
      props,
      title: data.title,
      description: data.description,
      seoProps: data.seoProps as object | undefined,
      sortOrder: data.order,
      isPublished: data.isPublished,
    };
    const updated = await prisma.page.upsert({
      where: { slug: existing.slug },
      update,
      create: {
        ...update,
        id: existing.id,
        slug: existing.slug,
        name: data.name ?? existing.name,
        props: props ?? (existing.props as object),
        isPublished: data.isPublished ?? existing.isPublished,
      },
    });
    return this.mapToEntity(updated);
  }

  async delete(id: string): Promise<boolean> {
    const page = await this.findById(id);
    if (!page) return false;
    if (DEFAULT_HEF_PAGES.some(({ slug }) => slug === page.slug)) {
      throw new Error("Trang hệ thống có thể ngừng xuất bản trong phần cài đặt trang.");
    }
    return (await prisma.page.deleteMany({ where: { id: page.id } })).count > 0;
  }

  async getSectionByKey(slug: string, sectionKey: string): Promise<UniversalSectionProps | null> {
    const page = await this.findBySlug(slug);
    if (!page) return null;
    const section = page.props[sectionKey];
    return section || null;
  }

  async updateSectionByKey(
    slug: string,
    sectionKey: string,
    sectionProps: UniversalSectionProps,
    existingOnly = false
  ): Promise<PageEntity | null> {
    const page = await this.findBySlug(slug);
    if (!page) return null;

    const currentSection = page.sections.find((section) => section.id === sectionKey)?.props;
    if (existingOnly && !currentSection) return null;
    const mergedProps: PagePropsMap = {
      ...page.props,
      [sectionKey]: {
        ...currentSection,
        ...sectionProps,
      },
    };

    return this.updatePropsBySlug(page.slug, mergedProps, page.updatedAt);
  }

  async updatePropsBySlug(
    slug: string,
    props: PagePropsMap,
    expectedUpdatedAt?: string
  ): Promise<PageEntity | null> {
    if (!expectedUpdatedAt) return this.update(slug, { props });

    const previous = new Date(expectedUpdatedAt);
    const result = await prisma.page.updateMany({
      where: { slug, updatedAt: previous },
      data: {
        props: sectionsToPageProps(pagePropsToSections(props)) as object,
        updatedAt: new Date(Math.max(Date.now(), previous.getTime() + 1)),
      },
    });
    if (result.count === 0)
      throw new Error("Trang vừa được chỉnh sửa. Tải lại trang trước khi lưu.");
    return this.findBySlug(slug);
  }

  async updateSections(pageId: string, sections: PageSection[]): Promise<PageEntity | null> {
    const page = await this.findById(pageId);
    if (!page) return null;
    const nextProps = sectionsToPageProps(sections);
    return this.updatePropsBySlug(page.slug, nextProps, page.updatedAt);
  }

  async updateSectionsBySlug(slug: string, sections: PageSection[]): Promise<PageEntity | null> {
    const nextProps = sectionsToPageProps(sections);
    return this.updatePropsBySlug(slug, nextProps);
  }
}

export const pageRepository = new PageRepository();
