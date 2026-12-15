/**
 * LAYER 3: REPOSITORY / DATA ACCESS CHO DANH MỤC DỮ LIỆU DÙNG CHUNG (MASTER DATA)
 * Truy vấn và thao tác CRUD các thực thể từ PostgreSQL (HeritageProject, Organization, News, Speaker, Award).
 * Hỗ trợ:
 * 1. Truy vấn danh sách theo mảng `ids: string[]` được lưu trong `Page.props` (giữ đúng thứ tự trong mảng `ids`).
 * 2. Truy vấn danh sách đầy đủ có phân trang (`getProjectsPaginated`, `getNewsPaginated`) cho các trang `/projects`, `/news`.
 */

import { prisma } from "@/lib/prisma";
import { generateSlug } from "@/lib/slug";
import { MOCK_NEWS_ARTICLES } from "@/features/news/data/news-fallback.data";
import { withNewsSlug } from "@/features/news/services/news-slug";
import type { Prisma } from "@prisma/client";
import { sanitizeNewsContent } from "@/features/news/services/news-content";
import type {
  MasterDataCategory,
  MasterDataProjectCategory,
  CreateCategoryDTO,
  UpdateCategoryDTO,
  MasterDataProject,
  CreateProjectDTO,
  UpdateProjectDTO,
  MasterDataOrganization,
  CreateOrganizationDTO,
  UpdateOrganizationDTO,
  MasterDataNews,
  CreateNewsDTO,
  UpdateNewsDTO,
  MasterDataSpeaker,
  CreateSpeakerDTO,
  UpdateSpeakerDTO,
  MasterDataAward,
  MasterDataAwardCategory,
  CreateAwardDTO,
  UpdateAwardDTO,
  MasterDataOverview,
  IMasterDataRepository,
} from "../types/master-data.types";
import { INITIAL_HERITAGE_PROJECTS } from "@/lib/mock-data";
import { fallbackHomePageData } from "@/features/home/data/home-fallback.data";

function parseCategoryId(rawId: string | number): number {
  if (typeof rawId === "number") return rawId;
  const direct = Number(rawId);
  if (!Number.isNaN(direct) && direct > 0) return direct;
  const match = String(rawId).match(/(\d+)/);
  return match ? Number(match[1]) : 0;
}

function matchesCategoryId(itemId: string, queryId: string): boolean {
  if (itemId === queryId) return true;
  const candidate = parseCategoryId(queryId);
  return candidate > 0 && parseCategoryId(itemId) === candidate;
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function awardRelations(ids: string[]) {
  return [...new Set(ids)].map((id) => ({ id: Number(id) }));
}

export class MasterDataRepository implements IMasterDataRepository {
  // In-memory fallbacks
  private inMemoryProjects: MasterDataProject[] = INITIAL_HERITAGE_PROJECTS.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    location: p.location,
    category: p.category,
    status: p.status,
    description: p.description,
    thumbnailUrl: p.imageUrl,
    annualRevenue: p.economicMetrics.annualRevenue,
    jobsCreated: p.economicMetrics.jobsCreated,
    conservationFundShare: p.economicMetrics.conservationFundShare,
    pageSlug: "projects",
    pageName: "Mô hình & Dự án",
    reusedPages: [
      "Trang chủ (props.showcase.ids)",
      "Trang Mô hình & Dự án (/projects - Phân trang)",
    ],
    createdAt: new Date().toISOString(),
  }));

  private inMemoryOrganizations: MasterDataOrganization[] = fallbackHomePageData.partners.map(
    (p) => ({
      id: p.id,
      name: p.name,
      shortName: p.shortName,
      category: p.category,
      categoryLabel: p.categoryLabel,
      logoUrl: p.logoUrl,
      websiteUrl: p.websiteUrl,
      reusedPages: [
        {
          pageSlug: "home",
          pageName: "Trang chủ (props.partners.ids)",
          roleLabel: p.categoryLabel,
        },
        {
          pageSlug: "about",
          pageName: "Giới thiệu (props.partners.ids)",
          roleLabel: "Đơn vị Đồng hành",
        },
      ],
      createdAt: new Date().toISOString(),
    })
  );

  private inMemoryNews: MasterDataNews[] = [
    ...fallbackHomePageData.featuredNews,
    ...fallbackHomePageData.latestNews,
  ].map((n, idx) => ({
    id: n.id,
    title: n.title,
    slug: n.slug,
    previousSlugs: MOCK_NEWS_ARTICLES.find(({ id }) => id === n.id)?.previousSlugs,
    excerpt: n.summary,
    coverImageUrl: n.thumbnailUrl,
    category: {
      id: (idx % 3) + 1,
      name: n.category,
    },
    categoryName: n.category,
    authorName: n.author,
    authorTitle: "Chuyên gia Di sản",
    status: "PUBLISHED",
    readingTimeMinutes: 5,
    pageSlug: "news",
    pageName: "Tin tức & Báo chí",
    reusedPages: ["Trang chủ (props.news.ids)", "Trang Tin tức & Báo chí (/news - Phân trang)"],
    publishedAt: n.publishedAt,
  }));

  private inMemorySpeakers: MasterDataSpeaker[] = [
    {
      id: "spk_1",
      name: "GS.TS. Trần Quốc Vượng",
      slug: "gs-ts-tran-quoc-vuong",
      degree: "Giáo sư, Tiến sĩ",
      title: "Chủ tịch Hội đồng Khoa học",
      organization: "Hội Di sản Văn hóa Việt Nam",
      avatarUrl:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
      bio: "Chuyên gia đầu ngành về khảo cổ học và kinh tế di sản.",
      reusedPages: ["Trang Giới thiệu (props.council.ids)", "Trang Diễn đàn (props.speakers.ids)"],
    },
    {
      id: "spk_2",
      name: "TS. Nguyễn Thị Bích Liên",
      slug: "ts-nguyen-thi-bich-lien",
      degree: "Tiến sĩ",
      title: "Viện trưởng",
      organization: "Viện Nghiên cứu Kinh tế Di sản (HEI)",
      avatarUrl:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&h=300&q=80",
      bio: "Chuyên gia tư vấn chính sách di sản cho UNESCO.",
      reusedPages: [
        "Trang Giới thiệu (props.council.ids & props.executive.ids)",
        "Trang Diễn đàn (props.speakers.ids)",
      ],
    },
    {
      id: "spk_3",
      name: "KTS. Lê Hoàng Phương",
      slug: "kts-le-hoang-phuong",
      degree: "Kiến trúc sư",
      title: "Giám đốc Quy hoạch Di sản",
      organization: "Viện Quy hoạch Đô thị & Nông thôn Quốc gia",
      avatarUrl:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&h=300&q=80",
      bio: "Chủ trì nhiều đồ án bảo tồn di tích đô thị và làng cổ tại Việt Nam.",
      reusedPages: ["Trang Giới thiệu (props.council.ids)", "Trang Diễn đàn (props.speakers.ids)"],
    },
  ];

  private inMemoryProjectCategories: MasterDataProjectCategory[] = [
    { id: "1", name: "Đô thị Di sản" },
    { id: "2", name: "Làng nghề Thủ công" },
    { id: "3", name: "Di sản Kép UNESCO" },
    { id: "4", name: "Không gian Di sản" },
    { id: "5", name: "Kinh tế & Cộng đồng" },
  ];

  private inMemoryCategories: MasterDataCategory[] = [
    { id: "1", name: "Hoạt Động Diễn Đàn" },
    { id: "2", name: "Chính Sách & Nghiên Cứu" },
    { id: "3", name: "Mô Hình & Thực Tiễn" },
  ];

  private inMemoryAwardCategories: MasterDataAwardCategory[] = [
    { id: "1", name: "Bảo Tồn Thích Ứng Xuất Sắc" },
    { id: "2", name: "Mô Hình Sinh Kế Di Sản Bản Địa" },
    { id: "3", name: "Đổi Mới Sáng Tạo & Số Hóa Di Sản" },
    { id: "4", name: "Doanh Nghiệp Tiên Phong Vì Di Sản" },
  ];

  private inMemoryAwards: MasterDataAward[] = [
    {
      id: "award_2026",
      year: 2026,
      name: "Giải Thưởng Phát Triển Bền Vững Chủ Động 2026",
      theme: "Kiến tạo giá trị – Phụng sự vị nhân sinh",
      nominationDeadline: "2026-10-15T23:59:59.000Z",
      isOpen: true,
      categories: [
        { id: "1", name: "Bảo Tồn Thích Ứng Xuất Sắc" },
        { id: "2", name: "Mô Hình Sinh Kế Di Sản Bản Địa" },
        { id: "3", name: "Đổi Mới Sáng Tạo & Số Hóa Di Sản" },
        { id: "4", name: "Doanh Nghiệp Tiên Phong Vì Di Sản" },
      ],
      reusedPages: [
        "Trang chủ (props.showcase.groups.ids)",
        "Trang Giải thưởng (props.categories.ids)",
      ],
    },
  ];

  // ========================================================
  // 0. CATEGORIES, PROJECT CATEGORIES & AWARD CATEGORIES CRUD (CHỈ GỒM ID TỰ TĂNG VÀ NAME)
  // ========================================================
  async getProjectCategories(allowFallback = true): Promise<MasterDataProjectCategory[]> {
    try {
      const items = await prisma.projectCategory.findMany();
      return items.map((c) => ({ id: String(c.id), name: c.name }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemoryProjectCategories;
  }

  async getProjectCategoryById(id: string): Promise<MasterDataProjectCategory | null> {
    try {
      const item = await prisma.projectCategory.findUnique({
        where: { id: parseCategoryId(id) },
      });
      if (item) return { id: String(item.id), name: item.name };
      return null;
    } catch {
      // Fallback
    }
    return this.inMemoryProjectCategories.find((c) => matchesCategoryId(c.id, id)) || null;
  }

  async createProjectCategory(dto: CreateCategoryDTO): Promise<MasterDataProjectCategory> {
    const created = await prisma.projectCategory.create({
      data: { name: dto.name },
    });
    const entity = { id: String(created.id), name: created.name };
    return entity;
  }

  async updateProjectCategory(
    id: string,
    dto: UpdateCategoryDTO
  ): Promise<MasterDataProjectCategory | null> {
    const updated = await prisma.projectCategory.update({
      where: { id: parseCategoryId(id) },
      data: { name: dto.name },
    });
    const entity = { id: String(updated.id), name: updated.name };

    return entity;
  }

  async deleteProjectCategory(id: string): Promise<boolean> {
    return (
      (await prisma.projectCategory.deleteMany({ where: { id: parseCategoryId(id) } })).count > 0
    );
  }

  async getCategories(allowFallback = true): Promise<MasterDataCategory[]> {
    try {
      const items = await prisma.category.findMany();
      return items.map((c) => ({ id: String(c.id), name: c.name }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemoryCategories;
  }

  async getCategoryById(id: string): Promise<MasterDataCategory | null> {
    try {
      const item = await prisma.category.findUnique({ where: { id: parseCategoryId(id) } });
      if (item) return { id: String(item.id), name: item.name };
      return null;
    } catch {
      // Fallback
    }
    return this.inMemoryCategories.find((c) => matchesCategoryId(c.id, id)) || null;
  }

  async createCategory(dto: CreateCategoryDTO): Promise<MasterDataCategory> {
    const created = await prisma.category.create({
      data: { name: dto.name },
    });
    const entity = { id: String(created.id), name: created.name };
    return entity;
  }

  async updateCategory(id: string, dto: UpdateCategoryDTO): Promise<MasterDataCategory | null> {
    const updated = await prisma.category.update({
      where: { id: parseCategoryId(id) },
      data: { name: dto.name },
    });
    const entity = { id: String(updated.id), name: updated.name };

    return entity;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return (await prisma.category.deleteMany({ where: { id: parseCategoryId(id) } })).count > 0;
  }

  async getAwardCategories(allowFallback = true): Promise<MasterDataAwardCategory[]> {
    try {
      const categories = await prisma.awardCategory.findMany({ orderBy: { id: "asc" } });
      return categories.map(({ id, name }) => ({ id: String(id), name }));
    } catch (error) {
      if (!allowFallback) throw error;
      return this.inMemoryAwardCategories;
    }
  }

  async getAwardCategoryById(id: string): Promise<MasterDataAwardCategory | null> {
    return (
      (await this.getAwardCategories()).find((category) => matchesCategoryId(category.id, id)) ??
      null
    );
  }

  async createAwardCategory(dto: CreateCategoryDTO): Promise<MasterDataAwardCategory> {
    const created = await prisma.awardCategory.create({ data: { name: dto.name } });
    return { id: String(created.id), name: created.name };
  }

  async updateAwardCategory(
    id: string,
    dto: UpdateCategoryDTO
  ): Promise<MasterDataAwardCategory | null> {
    const categoryId = parseCategoryId(id);
    const updated = await prisma.awardCategory.update({
      where: { id: categoryId },
      data: { name: dto.name },
    });
    return { id: String(updated.id), name: updated.name };
  }

  async deleteAwardCategory(id: string): Promise<boolean> {
    return (
      (await prisma.awardCategory.deleteMany({ where: { id: parseCategoryId(id) } })).count > 0
    );
  }

  // ========================================================
  // HELPER: SẮP XẾP KẾT QUẢ THEO ĐÚNG THỨ TỰ MẢNG `ids` TRONG PAGE.PROPS
  // ========================================================
  private orderByIds<T extends { id: string; slug?: string; previousSlugs?: string[] }>(
    items: T[],
    ids: Array<string | number>
  ): T[] {
    if (!ids || ids.length === 0) return [];
    const byId = new Map<string, T>();
    for (const item of items) {
      byId.set(item.id, item);
      if (item.slug) {
        byId.set(item.slug, item);
      }
      for (const slug of item.previousSlugs ?? []) byId.set(slug, item);
    }
    const ordered: T[] = [];
    for (const rawId of ids) {
      const strId = String(rawId);
      const legacyNumericId = /^(?:spk_|award_cat_)([1-9]\d*)$/.exec(strId)?.[1];
      const found = byId.get(strId) ?? (legacyNumericId ? byId.get(legacyNumericId) : undefined);
      if (found) {
        ordered.push(found);
      }
    }
    return ordered;
  }

  // ========================================================
  // 1. PROJECTS CRUD + RESOLVE BY IDS + PAGINATION
  // ========================================================
  private async resolveProjectCategoryId(
    categoryId?: string,
    categoryName?: string
  ): Promise<{ id: number; name: string }> {
    if (categoryId) {
      const byId = await prisma.projectCategory.findUnique({
        where: { id: parseCategoryId(categoryId) },
      });
      if (byId) return { id: byId.id, name: byId.name };
    }
    if (categoryId) throw new Error("Phân loại dự án không còn tồn tại.");
    const cleanName = (categoryName || "Đô thị Di sản").trim();
    const existing = await prisma.projectCategory.findFirst({
      where: { name: cleanName },
    });
    if (existing) return { id: existing.id, name: existing.name };
    const created = await prisma.projectCategory.create({
      data: { name: cleanName },
    });
    return { id: created.id, name: created.name };
  }

  async getProjects(allowFallback = true): Promise<MasterDataProject[]> {
    try {
      const items = await prisma.project.findMany({
        include: { category: true },
        orderBy: { createdAt: "desc" },
      });

      return items.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        location: p.location,
        categoryId: String(p.categoryId),
        category: p.category?.name || "Đô thị Di sản",
        status: p.status,
        description: p.description,
        thumbnailUrl: p.thumbnailUrl,
        annualRevenue: p.annualRevenue,
        jobsCreated: p.jobsCreated,
        conservationFundShare: p.conservationFundShare,
        ownerOrg: p.ownerOrg,
        websiteUrl: p.websiteUrl,
        isFeatured: p.isFeatured,
        highlights: stringList(p.highlights),
        galleryUrls: stringList(p.galleryUrls),
        pageSlug: "projects",
        pageName: "Mô hình & Dự án",
        reusedPages: ["Trang chủ (props.showcase.ids)", "Trang Mô hình & Dự án (/projects)"],
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback in-memory
    }
    return this.inMemoryProjects;
  }

  async getProjectsByIds(ids: Array<string | number>): Promise<MasterDataProject[]> {
    if (!ids || ids.length === 0) return [];
    const all = await this.getProjects();
    return this.orderByIds(all, ids);
  }

  async getProjectsPaginated(params?: {
    page?: number;
    limit?: number;
    category?: string;
    location?: string;
    search?: string;
  }): Promise<{ items: MasterDataProject[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, Number(params?.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params?.limit) || 12));
    const all = await this.getProjects();

    const filtered = all.filter((p) => {
      if (params?.category && params.category !== "Tất cả" && p.category !== params.category) {
        return false;
      }
      if (params?.location && !p.location.toLowerCase().includes(params.location.toLowerCase())) {
        return false;
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        const matchName = p.name.toLowerCase().includes(q);
        const matchLoc = p.location.toLowerCase().includes(q);
        const matchDesc = (p.description || "").toLowerCase().includes(q);
        if (!matchName && !matchLoc && !matchDesc) return false;
      }
      return true;
    });

    const start = (page - 1) * limit;
    return {
      items: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  }

  async getProjectById(id: string): Promise<MasterDataProject | null> {
    try {
      const p = await prisma.project.findUnique({
        where: { id },
        include: { category: true },
      });
      if (p) {
        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          location: p.location,
          categoryId: String(p.categoryId),
          category: p.category?.name || "Đô thị Di sản",
          status: p.status,
          description: p.description,
          thumbnailUrl: p.thumbnailUrl,
          annualRevenue: p.annualRevenue,
          jobsCreated: p.jobsCreated,
          conservationFundShare: p.conservationFundShare,
          ownerOrg: p.ownerOrg,
          websiteUrl: p.websiteUrl,
          isFeatured: p.isFeatured,
          highlights: stringList(p.highlights),
          galleryUrls: stringList(p.galleryUrls),
          pageSlug: "projects",
          pageName: "Mô hình & Dự án",
          reusedPages: ["Trang chủ (props.showcase.ids)", "Trang Mô hình & Dự án (/projects)"],
          createdAt: p.createdAt.toISOString(),
          updatedAt: p.updatedAt.toISOString(),
        };
      }
      return null;
    } catch {
      // Fallback
    }
    return this.inMemoryProjects.find((p) => p.id === id || p.slug === id) || null;
  }

  async createProject(dto: CreateProjectDTO): Promise<MasterDataProject> {
    const slug = dto.slug || generateSlug(dto.name);
    const cat = await this.resolveProjectCategoryId(dto.categoryId, dto.category);
    const created = await prisma.project.create({
      data: {
        name: dto.name,
        slug,
        location: dto.location,
        categoryId: cat.id,
        status: dto.status || "Đang vận hành",
        description: dto.description || "",
        annualRevenue: dto.annualRevenue,
        jobsCreated: dto.jobsCreated || 0,
        conservationFundShare: dto.conservationFundShare,
        ownerOrg: dto.ownerOrg,
        websiteUrl: dto.websiteUrl,
        thumbnailUrl: dto.thumbnailUrl,
        highlights: dto.highlights,
        galleryUrls: dto.galleryUrls,
        isFeatured: dto.isFeatured || false,
      },
      include: { category: true },
    });

    const entity: MasterDataProject = {
      id: created.id,
      name: created.name,
      slug: created.slug,
      location: created.location,
      categoryId: String(created.categoryId),
      category: created.category?.name || cat.name,
      status: created.status,
      description: created.description,
      thumbnailUrl: created.thumbnailUrl,
      annualRevenue: created.annualRevenue,
      jobsCreated: created.jobsCreated,
      conservationFundShare: created.conservationFundShare,
      ownerOrg: created.ownerOrg,
      websiteUrl: created.websiteUrl,
      isFeatured: created.isFeatured,
      highlights: stringList(created.highlights),
      galleryUrls: stringList(created.galleryUrls),
      pageSlug: "projects",
      pageName: "Mô hình & Dự án",
      reusedPages: ["Trang chủ (props.showcase.ids)", "Trang Mô hình & Dự án (/projects)"],
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
    return entity;
  }

  async updateProject(id: string, dto: UpdateProjectDTO): Promise<MasterDataProject | null> {
    const cat =
      dto.categoryId || dto.category
        ? await this.resolveProjectCategoryId(dto.categoryId, dto.category)
        : undefined;

    const updated = await prisma.project.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        location: dto.location,
        ...(cat ? { categoryId: cat.id } : {}),
        status: dto.status,
        description: dto.description,
        annualRevenue: dto.annualRevenue,
        jobsCreated: dto.jobsCreated,
        conservationFundShare: dto.conservationFundShare,
        ownerOrg: dto.ownerOrg,
        websiteUrl: dto.websiteUrl,
        thumbnailUrl: dto.thumbnailUrl,
        highlights: dto.highlights,
        galleryUrls: dto.galleryUrls,
        isFeatured: dto.isFeatured,
      },
      include: { category: true },
    });

    const entity: MasterDataProject = {
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      location: updated.location,
      categoryId: String(updated.categoryId),
      category: updated.category?.name || dto.category || "Đô thị Di sản",
      status: updated.status,
      description: updated.description,
      thumbnailUrl: updated.thumbnailUrl,
      annualRevenue: updated.annualRevenue,
      jobsCreated: updated.jobsCreated,
      conservationFundShare: updated.conservationFundShare,
      ownerOrg: updated.ownerOrg,
      websiteUrl: updated.websiteUrl,
      isFeatured: updated.isFeatured,
      highlights: stringList(updated.highlights),
      galleryUrls: stringList(updated.galleryUrls),
      pageSlug: "projects",
      pageName: "Mô hình & Dự án",
      reusedPages: ["Trang chủ (props.showcase.ids)", "Trang Mô hình & Dự án (/projects)"],
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return entity;
  }

  async deleteProject(id: string): Promise<boolean> {
    return (await prisma.project.deleteMany({ where: { id } })).count > 0;
  }

  // ========================================================
  // 2. ORGANIZATIONS CRUD + RESOLVE BY IDS
  // ========================================================
  private getCategoryLabel(cat: string): string {
    const labels: Record<string, string> = {
      STEERING: "Cơ quan Chỉ đạo",
      HOSTING: "Cơ quan Chủ trì & Đăng cai",
      ORGANIZING: "Đơn vị Tổ chức & Điều hành",
      COMPANION: "Đối tác Đồng hành & Học thuật",
      STRATEGIC: "Nhà Tài trợ Chiến lược",
      MEDIA: "Bảo trợ Truyền thông & Báo chí",
    };
    return labels[cat] || cat;
  }

  async getOrganizations(allowFallback = true): Promise<MasterDataOrganization[]> {
    try {
      const items = await prisma.organization.findMany({
        orderBy: { createdAt: "asc" },
      });

      return items.map((org) => ({
        id: org.id,
        name: org.name,
        shortName: org.shortName,
        category: org.category,
        categoryLabel: this.getCategoryLabel(org.category),
        logoUrl: org.logoUrl,
        websiteUrl: org.websiteUrl,
        reusedPages: [
          {
            pageSlug: "home",
            pageName: "Trang chủ (props.partners.ids)",
            roleLabel: this.getCategoryLabel(org.category),
          },
          {
            pageSlug: "about",
            pageName: "Giới thiệu (props.partners.ids)",
            roleLabel: this.getCategoryLabel(org.category),
          },
        ],
        createdAt: org.createdAt.toISOString(),
        updatedAt: org.updatedAt.toISOString(),
      }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemoryOrganizations;
  }

  async getOrganizationsByIds(ids: Array<string | number>): Promise<MasterDataOrganization[]> {
    if (!ids || ids.length === 0) return [];
    const all = await this.getOrganizations();
    return this.orderByIds(all, ids);
  }

  async getOrganizationById(id: string): Promise<MasterDataOrganization | null> {
    try {
      const org = await prisma.organization.findUnique({
        where: { id },
      });
      if (org) {
        return {
          id: org.id,
          name: org.name,
          shortName: org.shortName,
          category: org.category,
          categoryLabel: this.getCategoryLabel(org.category),
          logoUrl: org.logoUrl,
          websiteUrl: org.websiteUrl,
          reusedPages: [
            {
              pageSlug: "home",
              pageName: "Trang chủ",
              roleLabel: this.getCategoryLabel(org.category),
            },
          ],
          createdAt: org.createdAt.toISOString(),
          updatedAt: org.updatedAt.toISOString(),
        };
      }
      return null;
    } catch {
      // Fallback
    }
    return this.inMemoryOrganizations.find((o) => o.id === id) || null;
  }

  async createOrganization(dto: CreateOrganizationDTO): Promise<MasterDataOrganization> {
    const created = await prisma.organization.create({
      data: {
        name: dto.name,
        shortName: dto.shortName,
        category: dto.category,
        logoUrl: dto.logoUrl,
        websiteUrl: dto.websiteUrl,
      },
    });

    const entity: MasterDataOrganization = {
      id: created.id,
      name: created.name,
      shortName: created.shortName,
      category: created.category,
      categoryLabel: this.getCategoryLabel(created.category),
      logoUrl: created.logoUrl,
      websiteUrl: created.websiteUrl,
      reusedPages: dto.reusedPages || [
        {
          pageSlug: "home",
          pageName: "Trang chủ",
          roleLabel: this.getCategoryLabel(created.category),
        },
      ],
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
    return entity;
  }

  async updateOrganization(
    id: string,
    dto: UpdateOrganizationDTO
  ): Promise<MasterDataOrganization | null> {
    const updated = await prisma.organization.update({
      where: { id },
      data: {
        name: dto.name,
        shortName: dto.shortName,
        category: dto.category,
        logoUrl: dto.logoUrl,
        websiteUrl: dto.websiteUrl,
      },
    });

    const entity: MasterDataOrganization = {
      id: updated.id,
      name: updated.name,
      shortName: updated.shortName,
      category: updated.category,
      categoryLabel: this.getCategoryLabel(updated.category),
      logoUrl: updated.logoUrl,
      websiteUrl: updated.websiteUrl,
      reusedPages: dto.reusedPages || [
        {
          pageSlug: "home",
          pageName: "Trang chủ",
          roleLabel: this.getCategoryLabel(updated.category),
        },
      ],
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return entity;
  }

  async deleteOrganization(id: string): Promise<boolean> {
    return (await prisma.organization.deleteMany({ where: { id } })).count > 0;
  }

  // ========================================================
  // 3. NEWS CRUD + RESOLVE BY IDS + PAGINATION
  // ========================================================
  async getNews(allowFallback = true): Promise<MasterDataNews[]> {
    try {
      const items = await prisma.news.findMany({
        include: { category: true, slugHistory: { select: { slug: true } } },
        orderBy: { publishedAt: "desc" },
      });

      return items.map((n) => ({
        id: n.id,
        title: n.title,
        slug: n.slug,
        previousSlugs: n.slugHistory.map(({ slug }) => slug).filter((slug) => slug !== n.slug),
        excerpt: n.excerpt,
        coverImageUrl: n.coverImageUrl,
        category: {
          id: n.categoryId,
          name: n.category?.name || "Thời sự Di sản",
        },
        categoryName: n.category?.name || "Thời sự Di sản",
        authorName: n.authorName,
        authorTitle: n.authorTitle,
        status: n.status,
        readingTimeMinutes: n.readingTimeMinutes,
        pageSlug: "news",
        pageName: "Tin tức & Báo chí",
        reusedPages: ["Trang chủ (props.news.ids)", "Trang Tin tức (/news - Phân trang)"],
        publishedAt: n.publishedAt?.toISOString() || null,
        createdAt: n.createdAt.toISOString(),
        updatedAt: n.updatedAt.toISOString(),
      }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemoryNews;
  }

  async getNewsByIds(ids: Array<string | number>): Promise<MasterDataNews[]> {
    if (!ids || ids.length === 0) return [];
    const all = await this.getNews();
    return this.orderByIds(all, ids);
  }

  async getPublishedNewsFeed(ids: Array<string | number>, minimumSize: number) {
    const catalog = await this.getNews();
    const published = catalog.filter(({ status }) => status === "PUBLISHED");
    const pinned = this.orderByIds(published, ids);
    const seen = new Set<string>();
    const items = [...pinned, ...published].filter(({ slug }) => {
      const key = slug.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return {
      items: items.slice(0, Math.max(minimumSize, pinned.length)),
      isFallback: catalog === this.inMemoryNews,
    };
  }

  async getNewsPaginated(params?: {
    page?: number;
    limit?: number;
    category?: string;
    search?: string;
  }): Promise<{ items: MasterDataNews[]; total: number; page: number; limit: number }> {
    const page = Math.max(1, Number(params?.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params?.limit) || 9));
    const all = await this.getNews();

    const filtered = all.filter((n) => {
      if (params?.category && params.category !== "Tất cả" && params.category !== "all") {
        const catMatch =
          String(n.category.id) === String(params.category) ||
          n.categoryName.toLowerCase().includes(params.category.toLowerCase()) ||
          generateSlug(n.categoryName).includes(generateSlug(params.category));
        if (!catMatch) return false;
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        const matchTitle = n.title.toLowerCase().includes(q);
        const matchExcerpt = n.excerpt.toLowerCase().includes(q);
        if (!matchTitle && !matchExcerpt) return false;
      }
      return true;
    });

    const start = (page - 1) * limit;
    return {
      items: filtered.slice(start, start + limit),
      total: filtered.length,
      page,
      limit,
    };
  }

  async getNewsById(id: string, includeContent = false): Promise<MasterDataNews | null> {
    try {
      const n = await prisma.news.findFirst({
        where: { OR: [{ id }, { slugHistory: { some: { slug: id } } }] },
        include: { category: true, contentDetail: includeContent },
      });
      if (n) {
        return {
          id: n.id,
          title: n.title,
          slug: n.slug,
          excerpt: n.excerpt,
          coverImageUrl: n.coverImageUrl,
          category: {
            id: n.categoryId,
            name: n.category?.name || "Thời sự Di sản",
          },
          categoryName: n.category?.name || "Thời sự Di sản",
          authorName: n.authorName,
          authorTitle: n.authorTitle,
          status: n.status,
          readingTimeMinutes: n.readingTimeMinutes,
          pageSlug: "news",
          pageName: "Tin tức & Báo chí",
          reusedPages: ["Trang chủ (props.news.ids)", "Trang Tin tức (/news)"],
          ...(includeContent ? { content: n.contentDetail?.contentHtml ?? null } : {}),
          publishedAt: n.publishedAt?.toISOString() || null,
          createdAt: n.createdAt.toISOString(),
          updatedAt: n.updatedAt.toISOString(),
        };
      }
      return null;
    } catch (error) {
      if (includeContent) throw error;
    }
    if (includeContent) return null;
    return this.inMemoryNews.find((n) => n.id === id || n.slug === id) || null;
  }

  async createNews(dto: CreateNewsDTO): Promise<MasterDataNews> {
    let category = dto.categoryId
      ? await prisma.category.findUnique({ where: { id: Number(dto.categoryId) } })
      : await prisma.category.findFirst({
          where: { name: dto.categoryName || "Thời sự Di sản" },
        });
    if (dto.categoryId && !category) throw new Error("Chuyên mục tin tức không còn tồn tại.");
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: dto.categoryName || "Thời sự Di sản",
        },
      });
    }

    const categoryId = category.id;
    const created = await withNewsSlug(dto.title, undefined, (slug) => prisma.news.create({
      data: {
        title: dto.title,
        slug,
        slugHistory: { create: { slug } },
        useDefaultAdvertisements: dto.advertisementIds == null,
        ...(dto.advertisementIds?.length && {
          advertisementPlacements: {
            create: dto.advertisementIds.map((id, position) => ({ advertisement: { connect: { id } }, position })),
          },
        }),
        excerpt: dto.excerpt,
        categoryId,
        authorName: dto.authorName,
        authorTitle: dto.authorTitle,
        coverImageUrl: dto.coverImageUrl,
        status: dto.status || "PUBLISHED",
        readingTimeMinutes: dto.readingTimeMinutes ?? 5,
        publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : dto.status === "DRAFT" ? null : new Date(),
        ...(dto.content !== undefined ? { contentDetail: { create: { contentHtml: sanitizeNewsContent(dto.content), contentJson: {} } } } : {}),
      },
      include: { category: true },
    }));

    const entity: MasterDataNews = {
      id: created.id,
      title: created.title,
      slug: created.slug,
      excerpt: created.excerpt,
      coverImageUrl: created.coverImageUrl,
      category: {
        id: created.categoryId,
        name: created.category.name,
      },
      categoryName: created.category.name,
      authorName: created.authorName,
      authorTitle: created.authorTitle,
      status: created.status,
      readingTimeMinutes: created.readingTimeMinutes,
      pageSlug: "news",
      pageName: "Tin tức & Báo chí",
      reusedPages: ["Trang chủ (props.news.ids)", "Trang Tin tức (/news)"],
      publishedAt: created.publishedAt?.toISOString() || null,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
    return entity;
  }

  async updateNews(id: string, dto: UpdateNewsDTO): Promise<MasterDataNews | null> {
    let categoryIdToUpdate: number | undefined;
    if (dto.categoryId) {
      categoryIdToUpdate = Number(dto.categoryId);
    } else if (dto.categoryName) {
      const foundCat = await prisma.category.findFirst({ where: { name: dto.categoryName } });
      if (foundCat) {
        categoryIdToUpdate = foundCat.id;
      }
    }

    const publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : undefined;
    const data: Prisma.NewsUpdateInput = {
      title: dto.title,
      excerpt: dto.excerpt,
      ...(categoryIdToUpdate ? { category: { connect: { id: categoryIdToUpdate } } } : {}),
      authorName: dto.authorName,
      authorTitle: dto.authorTitle,
      coverImageUrl: dto.coverImageUrl,
      status: dto.status,
      readingTimeMinutes: dto.readingTimeMinutes,
      publishedAt,
      ...(dto.content !== undefined ? {
        contentDetail: {
          upsert: {
            create: { contentHtml: sanitizeNewsContent(dto.content), contentJson: {} },
            update: { contentHtml: sanitizeNewsContent(dto.content) },
          },
        },
      } : {}),
    };
    const save = async (slug?: string, reserve = false) => {
      const selection = dto.advertisementIds;
      const update = prisma.news.update({
        where: { id },
        data: {
          ...data,
          slug,
          ...(slug && reserve && { slugHistory: { create: { slug } } }),
          ...(selection !== undefined && { useDefaultAdvertisements: selection === null }),
        },
        include: { category: true },
      });
      if (selection === undefined) return update;

      const [updated] = await prisma.$transaction([
        update,
        prisma.newsAdvertisementPlacement.deleteMany({ where: { newsId: id } }),
        ...(selection?.length ? [prisma.newsAdvertisementPlacement.createMany({
          data: selection.map((advertisementId, position) => ({ newsId: id, advertisementId, position })),
        })] : []),
      ]);
      return updated;
    };
    const updated = dto.title === undefined ? await save() : await withNewsSlug(dto.title, id, save);

    const entity: MasterDataNews = {
      id: updated.id,
      title: updated.title,
      slug: updated.slug,
      excerpt: updated.excerpt,
      coverImageUrl: updated.coverImageUrl,
      category: {
        id: updated.categoryId,
        name: updated.category.name,
      },
      categoryName: updated.category.name,
      authorName: updated.authorName,
      authorTitle: updated.authorTitle,
      status: updated.status,
      readingTimeMinutes: updated.readingTimeMinutes,
      pageSlug: "news",
      pageName: "Tin tức & Báo chí",
      reusedPages: ["Trang chủ (props.news.ids)", "Trang Tin tức (/news)"],
      publishedAt: updated.publishedAt?.toISOString() || null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };

    return entity;
  }

  async deleteNews(id: string): Promise<boolean> {
    return (await prisma.news.deleteMany({ where: { id } })).count > 0;
  }

  // ========================================================
  // 4. SPEAKERS / GUESTS CRUD + RESOLVE BY IDS
  // ========================================================
  async getSpeakers(allowFallback = true): Promise<MasterDataSpeaker[]> {
    try {
      const items = await prisma.guest.findMany({
        orderBy: { id: "asc" },
      });

      return items.map((s) => ({
        id: String(s.id),
        name: s.name,
        slug: generateSlug(s.name),
        degree: null,
        title: s.title || "",
        organization: s.organization || "",
        avatarUrl:
          s.avatar ||
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
        bio: s.quote,
        reusedPages: [
          "Trang Giới thiệu (props.council.ids)",
          "Trang Diễn đàn (props.speakers.ids)",
        ],
      }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemorySpeakers;
  }

  async getSpeakersByIds(ids: Array<string | number>): Promise<MasterDataSpeaker[]> {
    if (!ids || ids.length === 0) return [];
    const all = await this.getSpeakers();
    return this.orderByIds(all, ids);
  }

  async getSpeakerById(id: string): Promise<MasterDataSpeaker | null> {
    try {
      const s = await prisma.guest.findUnique({
        where: { id: parseCategoryId(id) },
      });
      if (s) {
        return {
          id: String(s.id),
          name: s.name,
          slug: generateSlug(s.name),
          degree: null,
          title: s.title || "",
          organization: s.organization || "",
          avatarUrl:
            s.avatar ||
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
          bio: s.quote,
          reusedPages: ["Trang Giới thiệu", "Trang Diễn đàn (/forum)"],
        };
      }
      return null;
    } catch {
      // Fallback
    }
    return this.inMemorySpeakers.find((s) => matchesCategoryId(s.id, id) || s.slug === id) || null;
  }

  async createSpeaker(dto: CreateSpeakerDTO): Promise<MasterDataSpeaker> {
    const slug = dto.slug || generateSlug(dto.name);
    const defaultAvatar =
      dto.avatarUrl ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80";
    const created = await prisma.guest.create({
      data: {
        name: dto.name,
        title: dto.title,
        organization: dto.organization,
        avatar: defaultAvatar,
        quote: dto.bio,
      },
    });

    const entity: MasterDataSpeaker = {
      id: String(created.id),
      name: created.name,
      slug,
      degree: dto.degree || null,
      title: created.title || "",
      organization: created.organization || "",
      avatarUrl: created.avatar || defaultAvatar,
      bio: created.quote,
      reusedPages: dto.reusedPages || ["Trang Giới thiệu", "Trang Diễn đàn (/forum)"],
    };
    return entity;
  }

  async updateSpeaker(id: string, dto: UpdateSpeakerDTO): Promise<MasterDataSpeaker | null> {
    const updated = await prisma.guest.update({
      where: { id: parseCategoryId(id) },
      data: {
        name: dto.name,
        title: dto.title,
        organization: dto.organization,
        avatar: dto.avatarUrl,
        quote: dto.bio,
      },
    });

    const entity: MasterDataSpeaker = {
      id: String(updated.id),
      name: updated.name,
      slug: generateSlug(updated.name),
      degree: dto.degree || null,
      title: updated.title || "",
      organization: updated.organization || "",
      avatarUrl:
        updated.avatar ||
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
      bio: updated.quote,
      reusedPages: dto.reusedPages || ["Trang Giới thiệu", "Trang Diễn đàn (/forum)"],
    };

    return entity;
  }

  async deleteSpeaker(id: string): Promise<boolean> {
    return (await prisma.guest.deleteMany({ where: { id: parseCategoryId(id) } })).count > 0;
  }

  // ========================================================
  // 5. AWARDS CRUD + RESOLVE BY IDS
  // ========================================================
  async getAwards(allowFallback = true): Promise<MasterDataAward[]> {
    try {
      const items = await prisma.award.findMany({
        orderBy: { year: "desc" },
        include: { categories: { orderBy: { id: "asc" } } },
      });

      return items.map((a) => ({
        id: a.id,
        year: a.year,
        name: a.name,
        theme: a.theme,
        nominationDeadline: a.nominationDeadline.toISOString(),
        isOpen: a.isOpen,
        rulesUrl: a.rulesUrl,
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
        categories: a.categories.map(({ id, name }) => ({ id: String(id), name })),
        reusedPages: ["Trang chủ (props.showcase.groups.ids)", "Trang Giải thưởng (/awards)"],
      }));
    } catch (error) {
      if (!allowFallback) throw error;
      // Fallback
    }
    return this.inMemoryAwards;
  }

  async getAwardCategoriesByIds(ids: Array<string | number>): Promise<MasterDataAwardCategory[]> {
    const allCategories = await this.getAwardCategories();
    if (!ids || ids.length === 0) return allCategories;
    return this.orderByIds(allCategories, ids);
  }

  async getAwardById(id: string): Promise<MasterDataAward | null> {
    try {
      const a = await prisma.award.findUnique({ where: { id }, include: { categories: true } });
      if (a) {
        return {
          id: a.id,
          year: a.year,
          name: a.name,
          theme: a.theme,
          nominationDeadline: a.nominationDeadline.toISOString(),
          isOpen: a.isOpen,
          rulesUrl: a.rulesUrl,
          createdAt: a.createdAt.toISOString(),
          updatedAt: a.updatedAt.toISOString(),
          categories: a.categories.map(({ id, name }) => ({ id: String(id), name })),
          reusedPages: ["Trang chủ", "Trang Giải thưởng (/awards)"],
        };
      }
      return null;
    } catch {
      // Fallback
    }
    return this.inMemoryAwards.find((a) => a.id === id) || null;
  }

  async createAward(dto: CreateAwardDTO): Promise<MasterDataAward> {
    const created = await prisma.award.create({
      data: {
        year: dto.year,
        name: dto.name,
        theme: dto.theme,
        nominationDeadline: new Date(dto.nominationDeadline),
        rulesUrl: dto.rulesUrl,
        isOpen: dto.isOpen ?? true,
        categories: dto.categoryIds ? { connect: awardRelations(dto.categoryIds) } : {
          connectOrCreate: [...new Set(dto.categories?.map(({ name }) => name))].map((name) => ({
            where: { name },
            create: { name },
          })),
        },
      },
      include: { categories: true },
    });

    const entity: MasterDataAward = {
      id: created.id,
      year: created.year,
      name: created.name,
      theme: created.theme,
      nominationDeadline: created.nominationDeadline.toISOString(),
      isOpen: created.isOpen,
      rulesUrl: created.rulesUrl,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
      categories: created.categories.map(({ id, name }) => ({ id: String(id), name })),
      reusedPages: dto.reusedPages || ["Trang chủ", "Trang Giải thưởng (/awards)"],
    };
    return entity;
  }

  async updateAward(id: string, dto: UpdateAwardDTO): Promise<MasterDataAward | null> {
    const updated = await prisma.award.update({
      where: { id },
      data: {
        year: dto.year,
        name: dto.name,
        theme: dto.theme,
        nominationDeadline: dto.nominationDeadline ? new Date(dto.nominationDeadline) : undefined,
        rulesUrl: dto.rulesUrl,
        isOpen: dto.isOpen,
        categories: dto.categoryIds ? { set: awardRelations(dto.categoryIds) } : dto.categories
          ? {
              set: [],
              connectOrCreate: [...new Set(dto.categories.map(({ name }) => name))].map((name) => ({
                where: { name },
                create: { name },
              })),
            }
          : undefined,
      },
      include: { categories: true },
    });

    const entity: MasterDataAward = {
      id: updated.id,
      year: updated.year,
      name: updated.name,
      theme: updated.theme,
      nominationDeadline: updated.nominationDeadline.toISOString(),
      isOpen: updated.isOpen,
      rulesUrl: updated.rulesUrl,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
      categories: updated.categories.map(({ id, name }) => ({ id: String(id), name })),
      reusedPages: ["Trang chủ", "Trang Giải thưởng (/awards)"],
    };

    return entity;
  }

  async deleteAward(id: string): Promise<boolean> {
    return (await prisma.award.deleteMany({ where: { id } })).count > 0;
  }

  // ========================================================
  // OVERVIEW
  // ========================================================
  async getOverview(allowFallback = true): Promise<MasterDataOverview> {
    const [
      projects,
      projectCategories,
      organizations,
      news,
      categories,
      speakers,
      awards,
      awardCategories,
    ] = await Promise.all([
      this.getProjects(allowFallback),
      this.getProjectCategories(allowFallback),
      this.getOrganizations(allowFallback),
      this.getNews(allowFallback),
      this.getCategories(allowFallback),
      this.getSpeakers(allowFallback),
      this.getAwards(allowFallback),
      this.getAwardCategories(allowFallback),
    ]);

    return {
      projects,
      projectCategories,
      organizations,
      news,
      categories,
      speakers,
      awards,
      awardCategories,
      stats: {
        totalProjects: projects.length,
        totalOrganizations: organizations.length,
        totalNews: news.length,
        totalSpeakers: speakers.length,
        totalAwardCategories: awardCategories.length,
      },
    };
  }
}

export const masterDataRepository = new MasterDataRepository();
