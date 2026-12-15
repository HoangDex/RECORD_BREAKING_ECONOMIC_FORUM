import type { ZodType } from "zod";
import { formatDateTimeVN, VIETNAM_TIMEZONE } from "@/lib/format-date";
import { createForumSessionAction, updateForumSessionAction, deleteForumSessionAction } from "@/features/forum/actions/forum-session.actions";
import { createForumSessionSchema, updateForumSessionSchema } from "@/features/forum/schemas/forum-session.schema";
import type { ForumSessionRecord } from "@/features/forum/types/forum-session.types";
import {
  createAwardAction, createAwardCategoryAction, createCategoryAction, createNewsAction,
  createOrganizationAction, createProjectAction, createSpeakerAction, deleteAwardAction,
  deleteAwardCategoryAction, deleteCategoryAction, deleteNewsAction, deleteOrganizationAction,
  deleteProjectAction, deleteProjectCategoryAction, deleteSpeakerAction,
  saveProjectCategoryAction, updateAwardAction, updateAwardCategoryAction, updateCategoryAction,
  updateNewsAction, updateOrganizationAction, updateProjectAction, updateSpeakerAction,
} from "../actions/master-data.actions";
import {
  createAwardSchema, createCategorySchema, createNewsSchema, createOrganizationSchema,
  createProjectSchema, createSpeakerSchema, updateAwardSchema, updateCategorySchema, updateNewsSchema,
  updateOrganizationSchema, updateProjectSchema, updateSpeakerSchema,
} from "../schemas/master-data.schema";
import { advertisementLayoutLabels, advertisementLayouts, type AdvertisementCatalogRecord } from "@/features/news/data/news-advertisements";
import { saveAdvertisementAction, deleteAdvertisementAction } from "@/features/news/actions/news-advertisements.actions";
import { newsEditorPath } from "@/features/news/data/news-editor-paths";
import type { MasterDataCategory, MasterDataNews, MasterDataOverview } from "../types/master-data.types";

export const catalogTabs = {
  projects: "Dự án",
  "project-categories": "Phân loại dự án",
  news: "Bài viết",
  "news-categories": "Chuyên mục tin",
  "news-ads": "Quảng cáo",
  organizations: "Đối tác",
  speakers: "Diễn giả",
  "forum-sessions": "Phiên diễn đàn",
  awards: "Kỳ giải thưởng",
  "award-categories": "Hạng mục giải thưởng",
} as const;

export type CatalogTab = keyof typeof catalogTabs;

export type CatalogField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "lines" | "number" | "select" | "checks" | "date" | "datetime-local" | "checkbox" | "image" | "gallery" | "article";
  editorHtml?: string;
  value?: string | number | boolean | string[] | null;
  options?: { id: string; name: string; avatarUrl?: string }[];
  emptyLabel?: string;
  required?: boolean;
  min?: number;
};

type Metadata = { label: string; value: string | number | null | undefined };

export type CatalogRecord = {
  id: string;
  title: string;
  summary: string;
  status?: string;
  image?: { url?: string | null; contain?: boolean };
  metadata: Metadata[];
  editorUrl?: string;
  fields?: () => CatalogField[] | Promise<CatalogField[]>;
};

type ActionResult = { success: boolean; error?: string };

type Catalog = {
  singular: string;
  records: CatalogRecord[];
  editorUrl?: string;
  newFields?: () => CatalogField[];
  save?: (id: string | null, values: Record<string, unknown>) => Promise<ActionResult>;
  remove: (id: string) => Promise<ActionResult>;
};

function mutations<Create, Update>(
  createSchema: ZodType<Create>,
  updateSchema: ZodType<Update>,
  create: (input: Create) => Promise<ActionResult>,
  update: (id: string, input: Update) => Promise<ActionResult>,
  remove: Catalog["remove"],
) {
  return {
    async save(id: string | null, values: Record<string, unknown>): Promise<ActionResult> {
      if (id) {
        const result = updateSchema.safeParse(values);
        return result.success ? update(id, result.data) : { success: false, error: result.error.issues[0]?.message };
      }
      const result = createSchema.safeParse(values);
      return result.success ? create(result.data) : { success: false, error: result.error.issues[0]?.message };
    },
    remove,
  };
}

function meta(label: string, value?: Metadata["value"]): Metadata {
  return { label, value };
}

function timestamps(item: { createdAt?: string; updatedAt?: string }): Metadata[] {
  return [
    meta("Ngày tạo", formatDateTimeVN(item.createdAt, false)),
    meta("Cập nhật gần nhất", formatDateTimeVN(item.updatedAt, false)),
  ];
}

function localDateTime(value: string | null | undefined) {
  if (!value) return "";
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: VIETNAM_TIMEZONE,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(new Date(value)).replace(" ", "T");
}

function field(name: string, label: string, value?: CatalogField["value"], options: Omit<CatalogField, "name" | "label" | "value"> = {}): CatalogField {
  return { name, label, value, ...options };
}

function categoryCatalog(
  singular: string,
  categories: MasterDataCategory[],
  usedBy: (id: string) => string[],
  actions: Required<Pick<Catalog, "save" | "remove">>,
): Catalog {
  const fields = (item?: MasterDataCategory) => [field("name", "Tên", item?.name, { required: true })];
  return {
    singular,
    records: categories.map((item) => {
      const names = usedBy(item.id);
      return {
        id: item.id,
        title: item.name,
        summary: `${names.length} bản ghi liên kết`,
        metadata: [meta("Mã quản lý", item.id), meta("Số mục đang dùng", names.length), meta("Các mục đang dùng", names.join(", "))],
        fields: () => fields(item),
      };
    }),
    newFields: fields,
    ...actions,
  };
}

const newsStatuses = { DRAFT: "Bản nháp", PUBLISHED: "Đã xuất bản", ARCHIVED: "Đã lưu trữ" };

export const buildNewsEditorFields = (categories: MasterDataCategory[], item?: MasterDataNews & { editorHtml?: string }): CatalogField[] => [
  field("title", "Tiêu đề", item?.title, { required: true }),
  field("categoryId", "Chuyên mục", item ? String(item.category.id) : "", { type: "select", options: categories, required: true }),
  field("status", "Trạng thái", item?.status ?? "DRAFT", { type: "select", required: true, options: Object.entries(newsStatuses).map(([id, name]) => ({ id, name })) }),
  field("authorName", "Tác giả", item?.authorName),
  field("authorTitle", "Chức danh tác giả", item?.authorTitle),
  field("coverImageUrl", "Ảnh bìa", item?.coverImageUrl, { type: "image" }),
  field("readingTimeMinutes", "Thời gian đọc (phút)", item?.readingTimeMinutes ?? 5, { type: "number", min: 1 }),
  field("publishedAt", "Ngày xuất bản (giờ Việt Nam)", localDateTime(item?.publishedAt), { type: "datetime-local" }),
  field("excerpt", "Tóm tắt", item?.excerpt, { type: "textarea", required: true }),
  field("content", "Nội dung bài viết", item?.content, { type: "article", editorHtml: item?.editorHtml }),
];

export const saveNewsEditor = mutations(
  createNewsSchema, updateNewsSchema, createNewsAction, updateNewsAction, deleteNewsAction,
).save;
const partnerGroups = [
  { id: "STEERING", name: "Cơ quan chỉ đạo" },
  { id: "HOSTING", name: "Đơn vị chủ trì" },
  { id: "ORGANIZING", name: "Đơn vị tổ chức" },
  { id: "COMPANION", name: "Đối tác đồng hành" },
  { id: "STRATEGIC", name: "Nhà tài trợ chiến lược" },
  { id: "MEDIA", name: "Bảo trợ truyền thông" },
];

export function getCatalog(tab: CatalogTab, data: MasterDataOverview): Catalog {
  switch (tab) {
    case "projects": {
      const categories = data.projectCategories ?? [];
      const fields = (item?: MasterDataOverview["projects"][number]) => [
        field("name", "Tên dự án", item?.name, { required: true }),
        field("slug", "Tên trong đường dẫn", item?.slug),
        field("location", "Địa phương", item?.location, { required: true }),
        field("categoryId", "Phân loại", item?.categoryId, { type: "select", options: categories, required: true }),
        field("status", "Trạng thái", item?.status ?? "Đang vận hành", { required: true }),
        field("ownerOrg", "Đơn vị phụ trách", item?.ownerOrg),
        field("thumbnailUrl", "Ảnh đại diện", item?.thumbnailUrl, { type: "image" }),
        field("websiteUrl", "Website", item?.websiteUrl),
        field("annualRevenue", "Doanh thu hằng năm", item?.annualRevenue),
        field("jobsCreated", "Việc làm tạo ra", item?.jobsCreated ?? 0, { type: "number", min: 0 }),
        field("conservationFundShare", "Tỷ lệ đóng góp bảo tồn", item?.conservationFundShare),
        field("isFeatured", "Dự án nổi bật", item?.isFeatured, { type: "checkbox" }),
        field("description", "Mô tả", item?.description, { type: "textarea" }),
        field("highlights", "Điểm nổi bật, mỗi mục một dòng", item?.highlights, { type: "lines" }),
        field("galleryUrls", "Thư viện ảnh", item?.galleryUrls, { type: "gallery" }),
      ];
      const actions = mutations(createProjectSchema, updateProjectSchema, createProjectAction, updateProjectAction, deleteProjectAction);
      return {
        singular: "dự án",
        records: data.projects.map((item) => ({
          id: item.id, title: item.name, summary: `${item.category} · ${item.location}`, status: item.status,
          image: { url: item.thumbnailUrl || item.galleryUrls?.[0] },
          metadata: [
            meta("Mã quản lý", item.id), meta("Tên trong đường dẫn", item.slug), meta("Phân loại", item.category),
            meta("Địa phương", item.location), meta("Trạng thái", item.status), meta("Đơn vị phụ trách", item.ownerOrg),
            meta("Website", item.websiteUrl), meta("Ảnh đại diện", item.thumbnailUrl),
            meta("Doanh thu", item.annualRevenue), meta("Việc làm", item.jobsCreated),
            meta("Đóng góp bảo tồn", item.conservationFundShare), meta("Nổi bật", item.isFeatured ? "Có" : "Không"),
            ...timestamps(item),
          ],
          fields: () => fields(item),
        })),
        newFields: fields,
        ...actions,
        save(id, values) {
          const category = categories.find((item) => item.id === values.categoryId);
          return actions.save(id, category ? { ...values, category: category.name } : values);
        },
      };
    }
    case "project-categories":
      return categoryCatalog(
        "phân loại dự án",
        data.projectCategories ?? [],
        (id) => data.projects.filter((item) => item.categoryId === id).map(({ name }) => name),
        mutations(createCategorySchema, updateCategorySchema, (input) => saveProjectCategoryAction(null, input),
          (id, input) => saveProjectCategoryAction(id, { name: input.name ?? "" }), deleteProjectCategoryAction),
      );
    case "news": {
      return {
        singular: "bài viết",
        editorUrl: newsEditorPath(),
        records: data.news.map((item) => {
          const status = newsStatuses[item.status as keyof typeof newsStatuses] ?? item.status;
          return {
            id: item.id, title: item.title, summary: item.categoryName, status,
            image: { url: item.coverImageUrl },
            metadata: [
              meta("Mã quản lý", item.id), meta("Tên trong đường dẫn", item.slug), meta("Trạng thái", status),
              meta("Chuyên mục", item.categoryName), meta("Tác giả", item.authorName), meta("Chức danh", item.authorTitle),
              meta("Ảnh bìa", item.coverImageUrl), meta("Thời gian đọc (phút)", item.readingTimeMinutes),
              meta("Ngày xuất bản", formatDateTimeVN(item.publishedAt, false)), ...timestamps(item),
            ],
            editorUrl: newsEditorPath(item.id),
          };
        }),
        remove: deleteNewsAction,
      };
    }
    case "news-ads": {
      const fields = (item?: AdvertisementCatalogRecord) => [
        field("title", "Tiêu đề quảng cáo", item?.title, { required: true }),
        field("href", "Link mở khi bấm vào quảng cáo", item?.href),
        field("imageUrl", "Ảnh quảng cáo", item?.imageUrl, { type: "image" }),
        field("layout", "Kiểu quảng cáo", item?.layout ?? "cover", {
          type: "select",
          required: true,
          options: advertisementLayouts.map((id) => ({ id, name: advertisementLayoutLabels[id] })),
        }),
        field("visible", "Hiển thị quảng cáo", item?.visible, { type: "checkbox" }),
        field("isDefault", "Dùng cho bài viết đang chọn quảng cáo mặc định", item?.isDefault, { type: "checkbox" }),
      ];
      return {
        singular: "quảng cáo",
        records: (data.newsAdvertisements ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          summary: item.isDefault ? "Quảng cáo mặc định" : "Đã gắn riêng: " + item.articleCount + " bài",
          status: item.visible ? "Đang hiển thị" : "Đang ẩn",
          image: { url: item.imageUrl },
          metadata: [
            meta("Kiểu quảng cáo", advertisementLayoutLabels[item.layout]),
            meta("Link đích", item.href),
            meta("Số bài gắn riêng", item.articleCount),
            meta("Dùng mặc định", item.isDefault ? "Có" : "Không"),
            ...timestamps(item),
          ],
          fields: () => fields(item),
        })),
        newFields: fields,
        save: saveAdvertisementAction,
        remove: deleteAdvertisementAction,
      };
    }
    case "news-categories":
      return categoryCatalog(
        "chuyên mục tin", data.categories ?? [],
        (id) => data.news.filter((item) => String(item.category.id) === id).map(({ title }) => title),
        mutations(createCategorySchema, updateCategorySchema, createCategoryAction, updateCategoryAction, deleteCategoryAction),
      );
    case "organizations": {
      const fields = (item?: MasterDataOverview["organizations"][number]) => [
        field("name", "Tên đối tác", item?.name, { required: true }),
        field("shortName", "Tên viết tắt", item?.shortName),
        field("category", "Vai trò đối tác", item?.category ?? "COMPANION", { type: "select", options: partnerGroups, required: true }),
        field("logoUrl", "Logo", item?.logoUrl, { type: "image" }),
        field("websiteUrl", "Website", item?.websiteUrl),
      ];
      return {
        singular: "đối tác",
        records: data.organizations.map((item) => ({
          id: item.id, title: item.name, summary: item.categoryLabel,
          image: { url: item.logoUrl, contain: true },
          metadata: [
            meta("Mã quản lý", item.id), meta("Tên viết tắt", item.shortName), meta("Vai trò đối tác", item.categoryLabel),
            meta("Logo", item.logoUrl), meta("Website", item.websiteUrl), ...timestamps(item),
          ],
          fields: () => fields(item),
        })),
        newFields: fields,
        ...mutations(createOrganizationSchema, updateOrganizationSchema, createOrganizationAction, updateOrganizationAction, deleteOrganizationAction),
      };
    }
    case "speakers": {
      const fields = (item?: MasterDataOverview["speakers"][number]) => [
        field("name", "Họ và tên", item?.name, { required: true }),
        field("title", "Chức vụ", item?.title, { required: true }),
        field("organization", "Đơn vị công tác", item?.organization, { required: true }),
        field("avatarUrl", "Ảnh chân dung", item?.avatarUrl, { type: "image" }),
        field("bio", "Tiểu sử", item?.bio, { type: "textarea" }),
      ];
      return {
        singular: "diễn giả",
        records: data.speakers.map((item) => ({
          id: item.id, title: item.name, summary: [item.title, item.organization].filter(Boolean).join(" · "),
          image: { url: item.avatarUrl },
          metadata: [meta("Mã quản lý", item.id), meta("Tên trong đường dẫn", item.slug), meta("Chức vụ", item.title),
            meta("Đơn vị", item.organization), meta("Ảnh chân dung", item.avatarUrl), meta("Tiểu sử", item.bio)],
          fields: () => fields(item),
        })),
        newFields: fields,
        ...mutations(createSpeakerSchema, updateSpeakerSchema, createSpeakerAction, updateSpeakerAction, deleteSpeakerAction),
      };
    }
    case "forum-sessions": {
      const editions = data.forumEditions ?? [];
      const speakers = data.speakers.map(({ id, name, avatarUrl }) => ({ id, name, avatarUrl }));
      const fields = (item?: ForumSessionRecord) => [
        field("title", "Tên phiên", item?.title, { required: true }),
        field("editionYear", "Kỳ diễn đàn", item?.editionYear ? String(item.editionYear) : "", {
          type: "select", options: editions, emptyLabel: "Chưa gắn kỳ diễn đàn",
        }),
        field("date", "Ngày diễn ra", item?.date, { type: "date" }),
        field("timeRange", "Khung giờ", item?.timeRange),
        field("room", "Địa điểm", item?.room),
        field("subTitle", "Tiêu đề phụ", item?.subTitle),
        field("description", "Nội dung phiên", item?.description, { type: "textarea" }),
        field("speakerIds", "Diễn giả từ danh mục", item?.speakerIds, { type: "checks", options: speakers }),
      ];
      return {
        singular: "phiên diễn đàn",
        records: (data.forumSessions ?? []).map((item) => {
          const edition = editions.find(({ id }) => id === String(item.editionYear))?.name ?? "Chưa gắn kỳ diễn đàn";
          const date = item.date.split("-").reverse().join("/");
          const status = item.speakerIds.length ? `${item.speakerIds.length} diễn giả` : "Chưa có diễn giả";
          return {
            id: item.id,
            title: item.title,
            summary: [edition, date, item.timeRange].filter(Boolean).join(" · "),
            status,
            metadata: [
              meta("Mã quản lý", item.id), meta("Kỳ diễn đàn", edition), meta("Ngày", date),
              meta("Khung giờ", item.timeRange), meta("Địa điểm", item.room),
              meta("Diễn giả", speakers.filter(({ id }) => item.speakerIds.includes(id)).map(({ name }) => name).join(", ") || status),
              ...timestamps(item),
            ],
            fields: () => fields(item),
          };
        }),
        newFields: fields,
        ...mutations(createForumSessionSchema, updateForumSessionSchema, createForumSessionAction, updateForumSessionAction, deleteForumSessionAction),
      };
    }
    case "awards": {
      const fields = (item?: MasterDataOverview["awards"][number]) => [
        field("name", "Tên giải thưởng", item?.name, { required: true }),
        field("year", "Năm tổ chức", item?.year, { type: "number", min: 2020, required: true }),
        field("theme", "Chủ đề", item?.theme, { required: true }),
        field("nominationDeadline", "Hạn đề cử (giờ Việt Nam)", localDateTime(item?.nominationDeadline), { type: "datetime-local", required: true }),
        field("rulesUrl", "Đường dẫn quy chế", item?.rulesUrl),
        field("isOpen", "Đang nhận đề cử", item?.isOpen ?? true, { type: "checkbox" }),
        field("categoryIds", "Hạng mục", item?.categories.map(({ id }) => id), { type: "checks", options: data.awardCategories ?? [] }),
      ];
      return {
        singular: "kỳ giải thưởng",
        records: data.awards.map((item) => ({
          id: item.id, title: item.name, summary: String(item.year), status: item.isOpen ? "Đang nhận đề cử" : "Đã đóng",
          metadata: [
            meta("Mã quản lý", item.id), meta("Năm", item.year), meta("Chủ đề", item.theme),
            meta("Trạng thái", item.isOpen ? "Đang nhận đề cử" : "Đã đóng"),
            meta("Hạn đề cử", formatDateTimeVN(item.nominationDeadline, false)), meta("Quy chế", item.rulesUrl),
            meta("Hạng mục", item.categories.map(({ name }) => name).join(", ")), ...timestamps(item),
          ],
          fields: () => fields(item),
        })),
        newFields: fields,
        ...mutations(createAwardSchema, updateAwardSchema, createAwardAction, updateAwardAction, deleteAwardAction),
      };
    }
    case "award-categories":
      return categoryCatalog(
        "hạng mục giải thưởng", data.awardCategories ?? [],
        (id) => data.awards.filter(({ categories }) => categories.some((category) => category.id === id)).map(({ name, year }) => `${name} ${year}`),
        mutations(createCategorySchema, updateCategorySchema, createAwardCategoryAction, updateAwardCategoryAction, deleteAwardCategoryAction),
      );
  }
}
