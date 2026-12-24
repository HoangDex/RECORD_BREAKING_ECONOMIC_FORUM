"use client";

import { defaultCouncilTitle } from "@/features/about/data/council-copy";
import { PersonnelRolesForm } from "./personnel-roles-form";
import { useEffect, useId, useState, type ReactNode } from "react";
import Link from "@/components/ui/app-link";
import { MOCK_AWARDS_DATA } from "@/features/awards/data/awards-fallback.data";
import { coreValueLabel, visionSectionCopy } from "@/features/about/data/vision-section-copy";
import { defaultForumYear, emptyForumCalendar, forumCalendarYears, forumYearSchema, type ForumEventDetails } from "@/features/forum/data/forum-event-details";
import { defaultForumNotice, defaultForumOverview, forumHeroActions, forumResourceCategories, forumResourceCategory } from "@/features/forum/data/forum-editor-content";
import { DocumentField } from "@/features/media/components/document-field";
import { HEF_2026_EDITION } from "@/features/forum/data/forum-fallback.data";
import { getForumSessionAssignments } from "@/features/forum/data/forum-program";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { cn } from "@/lib/utils";
import { ImageField } from "@/features/media/components/image-field";
import { VideoField } from "@/features/media/components/video-field";
import { defaultIntroMedia } from "@/features/home/data/intro-media";
import { homeAgendaHeading, homeSessionLimit } from "@/features/home/data/home-event-agenda";
import { homeNewsletterContent } from "@/features/home/data/home-newsletter";
import { HefIcon } from "@/components/icons/hef-icon";
import { IconPicker } from "@/components/icons/icon-picker";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Trash2,
  Database,
  Layers,
  Link2,
  BarChart3,
  LayoutGrid,
  FileText,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import type {
  ActionItem,
  StatItem,
  CardItem,
  GroupItem,
  UniversalSectionProps,
} from "../../../types/page.types";
import type { MasterDataOverview } from "../../../types/master-data.types";
import { ForumSessionOrder } from "./forum-session-order";
import { SpeakerOrder } from "./speaker-order";
import { ForumSessionAssignmentsForm } from "./forum-session-assignments-form";

interface GenericSectionFormProps {
  pageSlug: string;
  sectionKey: string;
  activeForumYear?: number;
  onPreviewRefresh?: () => void;
  propsData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

interface CatalogOption {
  id: string;
  label: string;
  detail?: string;
  aliases?: string[];
  image?: { url?: string | null; contain?: boolean };
}

function CatalogChoices({ options, ids, onChange, label = "Nội dung hiển thị", single = false }: {
  options: CatalogOption[] | undefined;
  ids: string[];
  onChange: (ids: string[]) => void;
  label?: string;
  single?: boolean;
}) {
  const [filter, setFilter] = useState("");
  const name = useId();
  if (!options) return <p className="text-sm text-muted-foreground">Đang tải danh sách…</p>;
  if (!options.length) return <p className="text-sm text-muted-foreground">Danh mục chưa có mục nào để chọn.</p>;

  const choices = options.map((option) => ({ ...option, values: [option.id, ...(option.aliases ?? [])] }));
  const missing = ids.filter((id) => !choices.some(({ values }) => values.includes(id)));
  const searchable = options.length > 7;
  const term = filter.trim().toLocaleLowerCase("vi");
  const filtered = searchable && term
    ? choices.filter(({ label, detail }) => `${label} ${detail ?? ""}`.toLocaleLowerCase("vi").includes(term))
    : choices;

  return (
    <fieldset className="min-w-0 space-y-2">
      <legend className="sr-only">{label}</legend>
      {searchable && (
        <Input value={filter} onChange={(event) => setFilter(event.target.value)} type="search" placeholder="Tìm theo tên" aria-label={`Tìm ${label.toLowerCase()}`} />
      )}
      <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
        {filtered.map(({ id, label, detail, values, image }) => {
          const checked = ids.some((value) => values.includes(value));
          return (
            <li key={id}>
              <label className={cn("flex cursor-pointer items-center gap-3 rounded-lg border p-2.5 text-sm transition-colors", checked ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-primary/50")}>
                {image && <ContentThumbnail {...image} className="h-11 w-15" sizes="60px" />}
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug font-medium">{label}</span>
                  {detail && <span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span>}
                </span>
                <input
                  type={single ? "radio" : "checkbox"}
                  name={single ? name : undefined}
                  checked={checked}
                  className="size-4 shrink-0 accent-primary"
                  onChange={(event) => onChange(single ? [id] : event.target.checked
                    ? [...ids, id]
                    : ids.filter((value) => !values.includes(value)))}
                />
              </label>
            </li>
          );
        })}
      </ul>
      {!filtered.length && <p className="text-sm text-muted-foreground">Không tìm thấy nội dung phù hợp.</p>}
      {missing.length > 0 && !single && (
        <p className="text-xs text-muted-foreground">
          {missing.length} mục đã chọn không còn trong danh sách.{" "}
          <button type="button" className="font-medium text-primary underline" onClick={() => onChange(ids.filter((id) => !missing.includes(id)))}>
            Bỏ các mục này
          </button>
        </p>
      )}
    </fieldset>
  );
}

function CatalogVisibility({ options, selected, defaults, error, onChange }: {
  options?: CatalogOption[];
  selected?: string[] | null;
  defaults: string[];
  error: boolean;
  onChange: (ids: string[] | null) => void;
}) {
  if (error) return <p role="alert" className="text-sm text-muted-foreground">Chưa tải được danh sách. Thử tải lại trang.</p>;
  const manual = selected != null;

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={manual} disabled={!options} className="size-4 accent-primary"
          onChange={(event) => onChange(event.target.checked ? defaults : null)} />
        Tự chọn mục hiển thị
      </label>
      <p className="text-xs text-muted-foreground">
        {manual ? selected.length === 0 ? "Chưa chọn mục nào. Danh sách trên web sẽ trống." : `Đã chọn ${selected.length} mục. Bỏ dấu tích để ẩn mục.`
          : "Website dùng danh sách hiện tại. Bật tùy chọn để chọn từng mục."}
      </p>
      {manual && <CatalogChoices options={options} ids={selected} onChange={onChange} />}
    </div>
  );
}

function catalogChoices(catalog: MasterDataOverview | null, key: string, page: string): CatalogOption[] | undefined {
  if (!catalog) return undefined;

  switch (key) {
    case "featured":
    case "featured_news":
    case "news":
      return catalog.news.filter(({ status }) => status === "PUBLISHED").map((item) => ({
        id: item.id,
        label: item.title,
        detail: item.categoryName,
        image: { url: item.coverImageUrl },
        aliases: item.id === "news_feat_1" ? [item.slug, ...(item.previousSlugs ?? []), "news_1", "news-1"] : [item.slug, ...(item.previousSlugs ?? [])],
      }));
    case "showcase":
      return catalog.projects.map((item) => ({
        id: item.id, label: item.name, detail: item.location, aliases: [item.slug],
        image: { url: item.thumbnailUrl || item.galleryUrls?.[0] },
      }));
    case "partners":
      return catalog.organizations.filter(({ category }) => {
        const sponsor = category === "STRATEGIC" || category === "MEDIA";
        return page === "about" ? !sponsor : page === "forum" ? sponsor : true;
      }).map((item) => ({
        id: item.id, label: item.name, detail: item.categoryLabel,
        image: { url: item.logoUrl, contain: true },
      }));
    case "speakers": {
      const profiles = catalog.speakers.map((item) => ({
        id: item.id, label: item.name, detail: item.title, image: { url: item.avatarUrl }, aliases: [item.slug, `spk_${item.id}`],
      }));
      const fallback = HEF_2026_EDITION.speakers;
      return [...profiles, ...fallback.filter(({ slug }) => !profiles.some(({ aliases }) => aliases.includes(slug)))
        .filter((speaker, index, list) => list.findIndex(({ id }) => id === speaker.id) === index)
        .map((item) => ({ id: item.id, label: item.name, detail: item.title, image: { url: item.avatarUrl }, aliases: [item.slug] }))];
    }
    case "categories": {
      const categories = (catalog.awardCategories ?? catalog.awards.flatMap((award) => award.categories))
        .map((item) => ({ id: item.id, label: item.name }));
      return [...categories, ...MOCK_AWARDS_DATA.categories.filter(({ id }) => !categories.some((item) => item.id === id))
        .map((item) => ({ id: item.id, label: item.title }))];
    }
    default:
      return [];
  }
}

const catalogLinks: Record<string, { tab: string; label: string }> = {
  news: { tab: "news", label: "Sửa bài viết" },
  showcase: { tab: "projects", label: "Sửa dự án" },
  partners: { tab: "organizations", label: "Sửa tên và logo của đơn vị" },
  speakers: { tab: "speakers", label: "Sửa tên và ảnh diễn giả" },
  sessions: { tab: "forum-sessions", label: "Sửa thông tin phiên" },
  council: { tab: "speakers", label: "Sửa tên và ảnh thành viên" },
  executive: { tab: "speakers", label: "Sửa tên và ảnh thành viên" },
  categories: { tab: "award-categories", label: "Sửa hạng mục giải thưởng" },
};

const textFields = [
  { key: "badge", label: "Dòng chữ nhỏ phía trên tiêu đề" },
  { key: "subBadge", label: "Dòng chữ nhấn mạnh" },
  { key: "quote", label: "Thông điệp hoặc trích dẫn" },
  { key: "description", label: "Đoạn mô tả" },
  { key: "note", label: "Ghi chú" },
  { key: "imageUrl", label: "Ảnh nền" },
  { key: "videoUrl", label: "Đường dẫn video" },
  { key: "address", label: "Địa chỉ" },
  { key: "hotline", label: "Số điện thoại" },
  { key: "email", label: "Email" },
  { key: "workingHours", label: "Giờ làm việc" },
  { key: "consentText", label: "Dòng chữ xác nhận trước khi gửi" },
  { key: "submitLabel", label: "Chữ trên nút gửi" },
] as const;

function EditorPanel({ title, icon: Icon, addLabel, onAdd, children }: {
  title: string;
  icon: LucideIcon;
  addLabel?: string;
  onAdd?: () => void;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 space-y-3 rounded-xl border border-border bg-muted/25 p-3 @sm:p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Icon className="size-4" aria-hidden />
          {title}
        </h3>
        {onAdd && (
          <Button type="button" size="sm" variant="outline" onClick={onAdd}>
            <Plus className="size-4" aria-hidden />
            {addLabel}
          </Button>
        )}
      </header>
      {children}
    </section>
  );
}

function ContentInput({ label, value, onChange, multiline = false }: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  return (
    <label className="grid min-w-0 content-start gap-1.5 text-xs font-semibold">
      {label}
      {multiline ? (
        <textarea rows={3} value={value ?? ""} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border border-input bg-card p-2 text-sm font-normal" />
      ) : (
        <Input value={value ?? ""} onChange={(event) => onChange(event.target.value)} className="h-10 bg-card text-sm font-normal" />
      )}
    </label>
  );
}

function RemoveItem({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button type="button" size="icon" variant="ghost" className="size-9 shrink-0 text-destructive" aria-label={label} title={label} onClick={onClick}>
      <Trash2 className="size-4" aria-hidden />
    </Button>
  );
}

export function GenericSectionForm({ pageSlug, sectionKey, propsData, onChange, activeForumYear = defaultForumYear, onPreviewRefresh }: GenericSectionFormProps) {
  const forumHero = pageSlug === "forum" && sectionKey === "hero";
  const forumCalendars = propsData.forumCalendars as Record<string, ForumEventDetails> | undefined;
  const currentForumYear = Number(propsData.activeForumYear ?? defaultForumYear);
  const [editingYear, setEditingYear] = useState<number>(currentForumYear);
  const [newYear, setNewYear] = useState("");
  const years = forumCalendarYears(forumCalendars);
  const eventDetails: ForumEventDetails = forumCalendars?.[editingYear] ??
    (editingYear === defaultForumYear ? propsData.forumEvent as ForumEventDetails | undefined : undefined) ?? emptyForumCalendar;
  const updateEventDetails = (patch: Partial<ForumEventDetails>) =>
    onChange("forumCalendars", { ...forumCalendars, [editingYear]: { ...eventDetails, ...patch } });
  const resources = pageSlug === "forum" && sectionKey === "resources";
  const vision = pageSlug === "about" && sectionKey === "vision";
  const [catalog, setCatalog] = useState<MasterDataOverview | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const chooseArticle = pageSlug === "news" && ["featured", "featured_news"].includes(sectionKey);
  const personnelSection = pageSlug === "about" && (sectionKey === "council" || sectionKey === "executive") ? sectionKey : undefined;
  const isSessions = sectionKey === "sessions" || sectionKey === "FORUM_SESSIONS";
  const catalogKey = isSessions ? "sessions" : sectionKey;
  const catalogLink = pageSlug === "awards" && sectionKey === "council" ? undefined : catalogLinks[catalogKey];
  const projectDirectory = pageSlug === "projects" && sectionKey === "directory";
  const chooseAward = pageSlug === "awards" && sectionKey === "hero";
  const newsDirectory = pageSlug === "news" && ["filter", "feed"].includes(sectionKey);
  const homeEvent = pageSlug === "home" && sectionKey === "event";
  const forumSpeakers = pageSlug === "forum" && sectionKey === "speakers";
  const forumFaq = pageSlug === "forum" && sectionKey === "faq";
  const usesCatalog = homeEvent || chooseArticle || chooseAward || projectDirectory || newsDirectory || Boolean(catalogLink);
  const catalogInclude = homeEvent ? "forum-agenda" : forumSpeakers ? "forum-speaker-order" : isSessions ? "forum-sessions" : "";

  useEffect(() => {
    if (!usesCatalog || personnelSection) return;
    const controller = new AbortController();
    const catalogUrl = catalogInclude ? "/api/catalog?include=" + catalogInclude : "/api/catalog";
    fetch(catalogUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Catalog unavailable");
        return response.json();
      })
      .then(({ data }) => {
        if (!data) throw new Error("Catalog unavailable");
        setCatalog(data as MasterDataOverview);
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalogError(true);
      });
    return () => controller.abort();
  }, [usesCatalog, catalogInclude, personnelSection, catalogAttempt]);

  const ids = Array.isArray(propsData.ids) ? propsData.ids.map(String) : [];
  const selected = (propsData as UniversalSectionProps).visibleIds;
  const actions = (Array.isArray(propsData.actions) ? propsData.actions : []) as ActionItem[];
  const stats = (Array.isArray(propsData.stats) ? propsData.stats : []) as StatItem[];
  const contactFaq = pageSlug === "contact" && sectionKey === "faq";
  const questions = (propsData as UniversalSectionProps).questions;
  const rawCards = contactFaq && questions
    ? questions.map(({ question, answer }) => ({ title: question, description: answer } as CardItem))
    : Array.isArray(propsData.cards) ? propsData.cards as CardItem[] : [];
  const cards = isSessions ? rawCards.map((card, index) => ({
    ...card,
    id: card.id ?? `session-${index + 1}`,
  })) : resources ? rawCards.map((card, index) => ({ ...card, category: forumResourceCategory(card, index) })) : rawCards;
  const updateCards = (items: CardItem[]) => {
    if (contactFaq) {
      onChange("questions", items.map(({ title, description }) => ({ question: title, answer: description ?? "" })));
    } else {
      onChange("cards", items);
    }
  };
  const groups = (Array.isArray(propsData.groups) ? propsData.groups : []) as GroupItem[];
  const homeCta = pageSlug === "home" && sectionKey === "cta";
  const newsletter = homeNewsletterContent(homeCta ? groups[0] : undefined);
  const updateNewsletter = (patch: Partial<GroupItem>) => onChange("groups", [
    { ...groups[0], ...patch }, ...groups.slice(1),
  ]);
  const homeAgenda = groups[1];
  const forumAgenda = catalog?.forumAgenda;
  const homeSelections = (propsData as UniversalSectionProps).homeSessionIdsByYear ?? {};
  const updateAgenda = (patch: Partial<GroupItem>) => onChange("groups", [
    groups[0] ?? {}, { ...homeAgenda, ...patch }, ...groups.slice(2),
  ]);
  const homeIntro = pageSlug === "home" && sectionKey === "pillars";
  const showIntroVideo = propsData.introMediaType !== "image";
  const fields = textFields.filter(({ key }) => {
    if (homeEvent && key === "badge") return false;
    if (homeIntro && (key === "imageUrl" || key === "videoUrl")) return false;
    if (key === "imageUrl" && ["home", "forum", "awards", "news", "projects", "contact"].includes(pageSlug) && sectionKey === "hero") return true;
    if (forumHero) return ["badge", "quote", "description", "imageUrl", "videoUrl"].includes(key);
    if (vision) return ["badge", "description", "quote", "note"].includes(key);
    if (pageSlug === "about" && sectionKey === "banner") return ["badge", "description", "imageUrl", "videoUrl"].includes(key);
    if (!Object.hasOwn(propsData, key)) return false;
    if (pageSlug === "projects" && sectionKey === "cta") return false;
    if (pageSlug !== "about") return true;
    if (sectionKey === "banner") return ["badge", "description", "imageUrl", "videoUrl"].includes(key);
    return !["council", "executive", "partners"].includes(sectionKey);
  });
  const options = catalogChoices(catalog, projectDirectory ? "showcase" : newsDirectory ? "news" : catalogKey, pageSlug);
  const preferredIds = sectionKey === "partners" ? groups.flatMap((group) => group.ids ?? []).map(String)
    : sectionKey === "showcase" ? groups[1]?.ids?.map(String) ?? [] : [];
  const legacyIds = preferredIds.length ? preferredIds : ids;
  const defaults = legacyIds.length && sectionKey !== "speakers"
    ? legacyIds.flatMap((id) => {
        const match = options?.find((option) => option.id === id || option.aliases?.includes(id));
        return match ? [match.id] : [];
      })
    : options?.map(({ id }) => id) ?? [];
  const showActionIcons = (pageSlug === "home" && ["hero", "pillars", "event", "news"].includes(sectionKey))
    || (pageSlug === "awards" && sectionKey === "hero");
  const categoryIcons = (propsData as UniversalSectionProps).categoryIcons ?? {};
  const awardCategories = selected != null || ids.length > 0
    ? options?.filter(({ id }) => (selected ?? ids).includes(id)) ?? []
    : MOCK_AWARDS_DATA.categories.map((item) => ({ id: item.id, label: item.title }));
  const showCardIcons = pageSlug === "home" && ["pillars", "cta"].includes(sectionKey)
    || pageSlug === "about" && sectionKey === "vision";
  const catalogHeading = sectionKey === "showcase" ? "Chọn dự án hiển thị" : "Chọn nội dung hiển thị";
  const visibility = <CatalogVisibility options={options} selected={selected} defaults={defaults} error={catalogError} onChange={(value) => onChange("visibleIds", value)} />;

  if (personnelSection) {
    return (
      <div className="space-y-4">
        {personnelSection === "council" && (
          <ContentInput
            label="Tiêu đề Hội đồng"
            value={String(propsData.title ?? defaultCouncilTitle)}
            onChange={(value) => onChange("title", value)}
          />
        )}
        <PersonnelRolesForm
          section={personnelSection}
          value={(propsData as UniversalSectionProps).personnelRoles}
          onChange={(value) => onChange("personnelRoles", value)}
        />
      </div>
    );
  }

  if (chooseArticle) {
    const currentId = typeof propsData.id === "string" ? propsData.id : ids[0] ?? "";
    const sideOptions = options?.filter(({ id, aliases }) => id !== currentId && !aliases?.includes(currentId));
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Bài viết hiển thị nổi bật</h3>
        {catalogError ? <p role="alert" className="text-sm text-muted-foreground">Chưa tải được danh sách bài viết. Thử tải lại trang.</p>
          : <CatalogChoices options={options} ids={currentId ? [currentId] : []} label="Bài viết nổi bật" single onChange={([id]) => onChange("id", id)} />}
        <div className="space-y-2 border-t border-border pt-3">
          <h3 className="text-sm font-semibold">Bài viết bên cạnh tin nổi bật</h3>
          <CatalogVisibility options={sideOptions} selected={selected} defaults={sideOptions?.slice(0, 5).map(({ id }) => id) ?? []}
            error={catalogError} onChange={(value) => onChange("visibleIds", value)} />
        </div>
        <Link className="inline-block text-sm font-medium text-primary underline" href="/admin/data?tab=news">Sửa nội dung bài viết trong Danh mục</Link>
      </div>
    );
  }

  if (projectDirectory) {
    return (
      <div className="space-y-3 text-sm">
        <h3 className="font-semibold">Dự án hiển thị trong danh sách</h3>
        {visibility}
        <Link className="inline-block font-medium text-primary underline" href="/admin/data?tab=projects">Quản lý dự án trong Danh mục</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {chooseAward && (
        <div className="space-y-2 rounded-lg border border-border bg-muted/25 p-3">
          <label className="grid gap-1 text-sm font-semibold">
            Kỳ giải thưởng hiển thị
            <select
              className="h-10 rounded-lg border border-input bg-card px-2 font-normal"
              value={(propsData as UniversalSectionProps).awardId ?? ""}
              disabled={!catalog}
              onChange={(event) => onChange("awardId", event.target.value || null)}
            >
              <option value="">Dùng tiêu đề và nội dung của trang</option>
              {catalog?.awards.map(({ id, name, year }) => <option key={id} value={id}>{year} · {name}</option>)}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">
            Khi chọn một kỳ, trang lấy tên, chủ đề và quy chế của kỳ đó.
          </p>
          <Link className="text-xs font-medium text-primary underline" href="/admin/data?tab=awards">Quản lý kỳ giải thưởng</Link>
        </div>
      )}
      {(sectionKey === "criteria" || sectionKey === "AWARDS_CRITERIA" || sectionKey === "AWARDS_RULES") && (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <label className="block space-y-1 text-sm">
            <span>Đường dẫn đến tệp quy chế</span>
            <Input
              value={(propsData.action as ActionItem | undefined)?.href || ""}
              onChange={(event) =>
                onChange("action", {
                  href: event.target.value,
                  label: "Tải quy chế (PDF)",
                })
              }
            />
          </label>
        </div>
      )}
      {forumHero && (
        <EditorPanel title="Lịch và lưu ý" icon={FileText}>
          <div className="grid gap-3 @sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-semibold">
              Kỳ cần chỉnh lịch
              <select className="h-10 rounded-lg border border-input bg-card px-2" value={editingYear} onChange={(event) => setEditingYear(Number(event.target.value))}>
                {years.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-semibold">
              Kỳ hiển thị ở trang Diễn đàn
              <select className="h-10 rounded-lg border border-input bg-card px-2" value={currentForumYear} onChange={(event) => onChange("activeForumYear", Number(event.target.value))}>
                {years.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
            <ContentInput label="Năm của kỳ mới" value={newYear} onChange={setNewYear} />
            <Button type="button" variant="outline" className="self-end" disabled={!forumYearSchema.safeParse(Number(newYear)).success || years.includes(Number(newYear))} onClick={() => {
              const year = Number(newYear);
              onChange("forumCalendars", { ...forumCalendars, [year]: emptyForumCalendar });
              setEditingYear(year);
              setNewYear("");
            }}>Thêm kỳ diễn đàn</Button>
            <label className="grid gap-1 text-xs font-semibold">
              Bắt đầu (giờ Việt Nam)
              <Input type="datetime-local" value={eventDetails.startsAt} onChange={(event) => updateEventDetails({ startsAt: event.target.value })} />
            </label>
            <label className="grid gap-1 text-xs font-semibold">
              Kết thúc (giờ Việt Nam)
              <Input type="datetime-local" min={eventDetails.startsAt} value={eventDetails.endsAt} onChange={(event) => updateEventDetails({ endsAt: event.target.value })} />
            </label>
            <ContentInput label="Tên kỳ diễn đàn" value={eventDetails.title} onChange={(title) => updateEventDetails({ title })} />
            <ContentInput label="Chủ đề của kỳ" value={eventDetails.theme} onChange={(theme) => updateEventDetails({ theme })} />
            <ContentInput label="Tên địa điểm" value={eventDetails.venue} onChange={(venue) => updateEventDetails({ venue })} />
            <ContentInput label="Địa chỉ địa điểm" value={eventDetails.address} onChange={(address) => updateEventDetails({ address })} />
            <ContentInput label="Tỉnh hoặc thành phố" value={eventDetails.locality} onChange={(locality) => updateEventDetails({ locality })} />
            <ContentInput label="Website đơn vị tổ chức" value={eventDetails.organizerUrl} onChange={(organizerUrl) => updateEventDetails({ organizerUrl })} />
          </div>
          <p className="text-xs text-muted-foreground">Ngày giờ và địa điểm được dùng chung trên trang Diễn đàn và trong dữ liệu sự kiện dành cho công cụ tìm kiếm.</p>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="accent-primary" checked={eventDetails.confirmed ?? (editingYear === defaultForumYear && propsData.isDateConfirmed === true)} onChange={(event) => updateEventDetails({ confirmed: event.target.checked })} />
            Lịch đã được xác nhận chính thức
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="accent-primary" checked={(editingYear === defaultForumYear ? propsData.noticeVisible as boolean | undefined : eventDetails.noticeVisible) ?? !(eventDetails.confirmed ?? propsData.isDateConfirmed)} onChange={(event) => editingYear === defaultForumYear ? onChange("noticeVisible", event.target.checked) : updateEventDetails({ noticeVisible: event.target.checked })} />
            Hiển thị dòng lưu ý
          </label>
          <ContentInput label="Nội dung lưu ý" multiline value={editingYear === defaultForumYear ? String(propsData.note ?? defaultForumNotice) : eventDetails.notice ?? ""} onChange={(note) => editingYear === defaultForumYear ? onChange("note", note) : updateEventDetails({ notice: note })} />
          <ContentInput label="Đơn vị tổ chức" value={eventDetails.organizer ?? String(propsData.organizer ?? HEF_2026_EDITION.organizer)} onChange={(organizer) => updateEventDetails({ organizer })} />
        </EditorPanel>
      )}
      {forumHero && (
        <EditorPanel title="Giới thiệu tổng quan" icon={FileText}>
          <ContentInput label="Tiêu đề tổng quan" value={String(propsData.overviewTitle ?? defaultForumOverview.title)} onChange={(value) => onChange("overviewTitle", value)} />
          <ContentInput label="Mô tả tổng quan" multiline value={String(propsData.overviewDescription ?? defaultForumOverview.description)} onChange={(value) => onChange("overviewDescription", value)} />
        </EditorPanel>
      )}
      {pageSlug === "about" && sectionKey === "banner" && (
        <EditorPanel title="Thông tin bên dưới phần giới thiệu" icon={FileText}>
          <ContentInput label="Trạng thái cơ cấu tổ chức" value={String(propsData.organizationStatusText ?? "Cơ cấu tổ chức chính thức")} onChange={(value) => onChange("organizationStatusText", value)} />
          <ContentInput label="Dòng ngày áp dụng" value={String(propsData.effectiveDateText ?? "Áp dụng từ 03/11/2026")} onChange={(value) => onChange("effectiveDateText", value)} />
        </EditorPanel>
      )}
      {vision && (
        <EditorPanel title="Tầm nhìn, sứ mệnh và hệ giá trị" icon={LayoutGrid}>
          <ContentInput label="Mô tả thêm về tầm nhìn" multiline value={String(propsData.visionDescription ?? visionSectionCopy.visionDescription)} onChange={(value) => onChange("visionDescription", value)} />
          <ContentInput label="Mô tả thêm về sứ mệnh" multiline value={String(propsData.missionDescription ?? visionSectionCopy.missionDescription)} onChange={(value) => onChange("missionDescription", value)} />
          <ContentInput label="Dòng chữ nhỏ của hệ giá trị" value={String(propsData.valuesBadge ?? visionSectionCopy.valuesBadge)} onChange={(value) => onChange("valuesBadge", value)} />
          <ContentInput label="Tiêu đề hệ giá trị" value={String(propsData.valuesTitle ?? visionSectionCopy.valuesTitle)} onChange={(value) => onChange("valuesTitle", value)} />
          <ContentInput label="Ghi chú bên cạnh tiêu đề hệ giá trị" value={String(propsData.valuesCaption ?? visionSectionCopy.valuesCaption)} onChange={(value) => onChange("valuesCaption", value)} />
          <ContentInput
            label="Dòng chữ dưới mỗi thẻ giá trị"
            value={String(propsData.valueCardNote ?? visionSectionCopy.valueCardNote)}
            onChange={(value) => onChange("valueCardNote", value)}
          />
          <p className="text-xs text-muted-foreground">Để trống để ẩn dòng chữ và dấu tích trên các thẻ giá trị.</p>
        </EditorPanel>
      )}
      {fields.length > 0 && (
        <EditorPanel title="Chữ và hình ảnh" icon={FileText}>
          <div className="grid items-start gap-3 @sm:grid-cols-2">
            {fields.map(({ key, label }) => {
              const multiline = key === "description" || key === "consentText" || (vision && (key === "quote" || key === "note"));
              const fullWidth = multiline || ["imageUrl", "videoUrl", "quote", "address"].includes(key);
              const value = String(propsData[key] ?? "");
              return (
                <div key={key} className={fullWidth ? "@sm:col-span-2" : undefined}>
                  {key === "imageUrl" ? (
                    <ImageField label={label} value={value} onChange={(value) => onChange(key, value)} />
                  ) : (
                    <ContentInput label={vision && key === "quote" ? "Trích dẫn tầm nhìn" : vision && key === "note" ? "Trích dẫn sứ mệnh" : label} value={value} multiline={multiline} onChange={(value) => onChange(key, value)} />
                  )}
                </div>
              );
            })}
          </div>
        </EditorPanel>
      )}

      {homeIntro && (
        <EditorPanel title="Ảnh hoặc video giới thiệu" icon={FileText}>
          <label className="grid gap-1.5 text-sm font-medium">
            Hiển thị bên cạnh phần giới thiệu
            <select
              value={showIntroVideo ? "video" : "image"}
              onChange={(event) => onChange("introMediaType", event.target.value)}
              className="h-10 rounded-lg border border-input bg-card px-3 font-normal"
            >
              <option value="video">Video và ảnh chờ</option>
              <option value="image">Chỉ hiển thị ảnh</option>
            </select>
          </label>
          {showIntroVideo && (
            <VideoField
              value={String(propsData.videoUrl ?? defaultIntroMedia.videoUrl)}
              onChange={(url) => onChange("videoUrl", url)}
            />
          )}
          <ImageField
            label={showIntroVideo ? "Ảnh chờ của video" : "Ảnh giới thiệu"}
            value={String(propsData.imageUrl ?? defaultIntroMedia.imageUrl)}
            onChange={(url) => onChange("imageUrl", url)}
          />
        </EditorPanel>
      )}

      {catalogLink && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Database className="size-4" aria-hidden />
            {isSessions ? "Thứ tự phiên · Kỳ " + activeForumYear : catalogHeading}
          </h3>
          {isSessions ? (
            catalogError ? <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
              Chưa tải được các phiên.
              <Button type="button" variant="outline" size="xs" onClick={() => {
                setCatalogError(false);
                setCatalogAttempt((attempt) => attempt + 1);
              }}>Tải lại danh sách</Button>
            </div> : catalog ? <ForumSessionOrder
              section={propsData as UniversalSectionProps}
              year={activeForumYear}
              sessions={catalog.forumSessions ?? []}
              homeSessionIds={catalog.homeSessionIdsByYear?.[activeForumYear]}
              onChange={onChange}
              onAssigned={(id) => {
                setCatalog((current) => current && ({
                  ...current,
                  forumSessions: current.forumSessions?.map((session) => session.id === id ? { ...session, editionYear: activeForumYear } : session),
                }));
                onPreviewRefresh?.();
              }}
            />
              : <p className="text-sm">Đang tải danh sách phiên…</p>
          ) : visibility}
          {forumSpeakers && catalog && options && <SpeakerOrder
            options={options}
            visibleIds={selected ?? catalog.forumSpeakerOrder ?? []}
            order={(propsData as UniversalSectionProps).speakerOrder ?? catalog.forumSpeakerOrder ?? []}
            onChange={(order) => onChange("speakerOrder", order)}
          />}
          <Link className="text-xs font-medium text-primary underline" href={`/admin/data?tab=${catalogLink.tab}`}>
            {catalogLink.label} trong Danh mục
          </Link>
        </div>
      )}
      {pageSlug === "home" && sectionKey === "showcase" && (
        <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
          <h3 className="text-sm font-semibold">Hạng mục giải thưởng hiển thị ở Trang chủ</h3>
          <CatalogVisibility options={catalogChoices(catalog, "categories", pageSlug)}
            selected={(propsData as UniversalSectionProps).awardVisibleIds}
            defaults={MOCK_AWARDS_DATA.categories.map(({ id }) => id)}
            error={catalogError} onChange={(value) => onChange("awardVisibleIds", value)} />
        </div>
      )}
      {isSessions && activeForumYear === defaultForumYear && getForumSessionAssignments(propsData as UniversalSectionProps).length > 0 && (
        <ForumSessionAssignmentsForm
          section={propsData as UniversalSectionProps}
          catalog={catalog?.speakers ?? []}
          onChange={onChange}
        />
      )}
      {newsDirectory && (
        <div className="space-y-3 rounded-xl border border-border bg-muted/25 p-3">
          <h3 className="text-sm font-semibold">Bài viết hiển thị trong danh sách có bộ lọc</h3>
          {visibility}
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium text-primary underline">
            <Link href="/admin/data?tab=news">Quản lý bài viết trong Danh mục</Link>
            <Link href="/admin/data?tab=news-categories">Sửa tên chuyên mục</Link>
          </div>
        </div>
      )}

      {pageSlug === "home" && sectionKey === "hero" && (
        <IconPicker label="Biểu tượng đầu trang" value={String(propsData.icon ?? "")} onChange={(icon) => onChange("icon", icon)} />
      )}
      {pageSlug === "awards" && sectionKey === "categories" && awardCategories.length > 0 && (
        <EditorPanel title="Biểu tượng hạng mục" icon={LayoutGrid}>
          <div className="grid gap-2 @lg:grid-cols-2">
            {awardCategories.map(({ id, label }) => (
              <IconPicker key={id} label={label} value={categoryIcons[id]} onChange={(icon) => onChange("categoryIcons", { ...categoryIcons, [id]: icon })} />
            ))}
          </div>
        </EditorPanel>
      )}

      {forumHero && (
        <EditorPanel title="Nút bấm đầu trang" icon={Link2}>
          {forumHeroActions(Array.isArray(propsData.actions) ? actions : undefined).map((action, index, all) => {
            const name = ["Đăng ký", "Chương trình", "Tài liệu"][index];
            const update = (patch: Partial<ActionItem>) => onChange("actions", all.map((item, position) => position === index ? { ...item, ...patch } : item));
            return (
              <div key={name} className="grid gap-2 @sm:grid-cols-2">
                <ContentInput label={`Chữ trên nút ${name}`} value={action.label} onChange={(label) => update({ label })} />
                <ContentInput label={`Đường dẫn nút ${name}`} value={action.href} onChange={(href) => update({ href })} />
              </div>
            );
          })}
        </EditorPanel>
      )}
      {!forumHero && Array.isArray(propsData.actions) && (
        <EditorPanel title="Nút bấm" icon={Link2} addLabel="Thêm nút" onAdd={() => onChange("actions", [...actions, { label: "Tìm hiểu thêm", href: "/" }])}>
          {actions.map((action, index) => {
            const update = (patch: Partial<ActionItem>) => onChange("actions", actions.map((item, position) => position === index ? { ...item, ...patch } : item));
            return (
              <div key={index} className="space-y-3 rounded-lg border border-border bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 text-sm font-semibold text-primary">{action.label || "Nút bấm"}</p>
                  <RemoveItem label="Xóa nút" onClick={() => onChange("actions", actions.filter((_, position) => position !== index))} />
                </div>
                <div className="grid gap-3 @sm:grid-cols-2">
                  <ContentInput label="Chữ trên nút" value={action.label} onChange={(label) => update({ label })} />
                  <ContentInput label="Đường dẫn khi bấm nút" value={action.href} onChange={(href) => update({ href })} />
                </div>
                {showActionIcons && <IconPicker label="Biểu tượng nút bấm" value={action.icon} onChange={(icon) => update({ icon })} />}
              </div>
            );
          })}
        </EditorPanel>
      )}

      {Array.isArray(propsData.stats) && (
        <EditorPanel title="Số liệu và thông tin" icon={BarChart3} addLabel="Thêm chỉ số" onAdd={() => onChange("stats", [...stats, { value: "100+", label: "Chỉ số mới" }])}>
          {stats.map((stat, index) => {
            const update = (patch: Partial<StatItem>) => onChange("stats", stats.map((item, position) => position === index ? { ...item, ...patch } : item));
            return (
              <div key={index} className="grid grid-cols-[6.25rem_minmax(0,1fr)_auto] items-end gap-2 @sm:gap-3">
                <ContentInput label="Số liệu" value={stat.value} onChange={(value) => update({ value })} />
                <ContentInput label="Tên số liệu" value={stat.label} onChange={(label) => update({ label })} />
                <RemoveItem label="Xóa chỉ số" onClick={() => onChange("stats", stats.filter((_, position) => position !== index))} />
              </div>
            );
          })}
        </EditorPanel>
      )}

      {forumFaq && <EditorPanel title="Câu hỏi dùng chung" icon={Layers}>
        <p className="text-sm text-muted-foreground">Danh sách câu hỏi và câu trả lời được dùng chung với trang Liên hệ.</p>
        <Link href="/admin/pages/contact?section=faq" className="text-sm font-semibold text-primary underline">
          Sửa câu hỏi ở trang Liên hệ
        </Link>
      </EditorPanel>}
      {!forumFaq && (!isSessions || (activeForumYear === defaultForumYear && cards.length > 0)) && (Array.isArray(propsData.cards) || contactFaq || resources || vision) && (
        <EditorPanel title={resources ? "Danh sách tài liệu" : vision ? "Các giá trị cốt lõi" : "Các ô nội dung"} icon={LayoutGrid} addLabel={resources ? "Thêm tài liệu" : vision ? "Thêm giá trị" : "Thêm ô nội dung"} onAdd={() => updateCards([...cards, {
          ...(isSessions ? { id: `session-${crypto.randomUUID()}` } : {}),
          ...(resources ? { category: "tham-luan", badge: "PDF", title: "Tài liệu mới" }
            : vision ? { title: "Giá trị mới", badge: coreValueLabel(undefined, cards.length) }
            : { badge: `THẺ 0${cards.length + 1}`, title: "Tiêu đề thẻ mới", subtitle: "", description: "Mô tả nội dung chi tiết của thẻ..." }),
        }])}>
          {cards.map((card, index) => {
            const hasImage = pageSlug === "home" ? ["hero", "pillars"].includes(sectionKey) :
              !["about", "forum", "awards", "news", "projects", "contact"].includes(pageSlug);
            const update = (patch: Partial<CardItem>) => updateCards(cards.map((item, position) => position === index ? { ...item, ...patch } : item));
            return (
              <details key={index} open={index === 0} className="group rounded-lg border border-border bg-card">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 p-2.5 text-sm font-semibold text-primary marker:content-none">
                  {card.imageUrl ? <ContentThumbnail url={card.imageUrl} className="h-10 w-14" sizes="56px" /> : card.icon && (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10">
                      <HefIcon name={card.icon} size="sm" aria-hidden />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">{card.title || card.badge || "Ô nội dung"}</span>
                  <ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden />
                </summary>
                <div className="space-y-3 border-t border-border p-3">
                  <div className="grid items-start gap-3 @sm:grid-cols-2">
                    <ContentInput label="Tiêu đề" value={card.title} onChange={(title) => update({ title })} />
                    <ContentInput label={resources ? "Định dạng tệp" : vision ? "Nhãn giá trị (ví dụ 01. GIÁ TRỊ)" : "Dòng chữ nhỏ"} value={vision ? coreValueLabel(card.badge, index) : card.badge} onChange={(badge) => update({ badge })} />
                    {resources ? (
                      <>
                        <label className="grid gap-1.5 text-xs font-semibold">
                          Nhóm tài liệu
                          <select className="h-10 rounded-lg border border-input bg-card px-2 text-sm" value={card.category} onChange={(event) => update({ category: event.target.value })}>
                            {forumResourceCategories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </label>
                        <ContentInput label="Dung lượng tệp" value={card.subBadge} onChange={(subBadge) => update({ subBadge })} />
                      </>
                    ) : !vision && (
                      <>
                        <ContentInput label={isSessions ? "Giờ và ngày" : "Dòng chữ dưới tiêu đề"} value={card.subtitle} onChange={(subtitle) => update({ subtitle })} />
                        {isSessions && <ContentInput label="Địa điểm" value={card.subBadge} onChange={(subBadge) => update({ subBadge })} />}
                        <ContentInput label="Ghi chú" value={card.note} onChange={(note) => update({ note })} />
                      </>
                    )}
                  </div>
                  {!resources && <ContentInput label="Mô tả" value={card.description} multiline onChange={(description) => update({ description })} />}
                  {resources && <DocumentField value={card.href?.startsWith("#") ? "" : card.href ?? ""} onChange={update} />}
                  {!resources && !vision && <div className="grid items-start gap-3 @sm:grid-cols-2">
                    <ContentInput label="Chữ trên nút" value={card.actionLabel} onChange={(actionLabel) => update({ actionLabel })} />
                    <ContentInput label="Đường dẫn khi bấm nút" value={card.href} onChange={(href) => update({ href })} />
                  </div>}
                  {showCardIcons && <IconPicker value={card.icon} onChange={(icon) => update({ icon })} />}
                  {hasImage && <ImageField label="Ảnh minh họa" value={card.imageUrl ?? ""} onChange={(imageUrl) => update({ imageUrl })} />}
                  <div className="flex justify-end">
                    <RemoveItem label="Xóa ô nội dung" onClick={() => updateCards(cards.filter((_, position) => position !== index))} />
                  </div>
                </div>
              </details>
            );
          })}
        </EditorPanel>
      )}

      {homeEvent && (
        <EditorPanel title="Chương trình các phiên nghị sự" icon={Layers}>
          <p className="text-sm text-muted-foreground">
            Các phiên lấy từ kỳ đang hiển thị trên trang Diễn đàn. Mặc định Trang chủ dùng {homeSessionLimit} phiên đầu. Bật tùy chọn bên dưới để chọn thêm hoặc thay thế, thứ tự vẫn theo trang Diễn đàn.
          </p>
          <Link href="/admin/pages/forum?section=sessions" className="inline-block text-sm font-semibold text-primary underline">
            Sắp xếp phiên và chọn phiên hiển thị
          </Link>
          {forumAgenda ? <CatalogVisibility
            options={forumAgenda.sessions.map(({ id, title, date }) => ({ id, label: title, detail: date }))}
            selected={homeSelections[forumAgenda.year]}
            defaults={forumAgenda.sessions.slice(0, homeSessionLimit).map(({ id }) => id)}
            error={catalogError}
            onChange={(value) => {
              const next = { ...homeSelections };
              if (value == null) delete next[forumAgenda.year];
              else next[forumAgenda.year] = value;
              onChange("homeSessionIdsByYear", next);
            }}
          /> : catalogError ? <Button type="button" variant="outline" onClick={() => {
            setCatalogError(false);
            setCatalogAttempt((attempt) => attempt + 1);
          }}>Tải lại danh sách phiên</Button> : <p className="text-sm text-muted-foreground">Đang tải các phiên…</p>}
          <ContentInput label="Tiêu đề chương trình" value={homeAgenda?.title ?? homeAgendaHeading.title} onChange={(title) => updateAgenda({ title })} />
          <ContentInput label="Mô tả chương trình" value={homeAgenda?.subtitle ?? homeAgendaHeading.subtitle} multiline onChange={(subtitle) => updateAgenda({ subtitle })} />
        </EditorPanel>
      )}

      {homeCta && (
        <EditorPanel title="Bản tin" icon={Layers}>
          <ContentInput label="Dòng chữ nhỏ" value={newsletter.badge} onChange={(badge) => updateNewsletter({ badge })} />
          <ContentInput label="Tiêu đề bản tin" value={newsletter.title} onChange={(title) => updateNewsletter({ title })} />
          <ContentInput label="Mô tả bản tin" value={newsletter.description} multiline onChange={(description) => updateNewsletter({ description })} />
          <ContentInput label="Lời gợi ý trong ô email" value={newsletter.note} onChange={(note) => updateNewsletter({ note })} />
          <ContentInput
            label="Nhãn nút nhận tin"
            value={newsletter.action.label}
            onChange={(label) => updateNewsletter({
              actions: [{ ...newsletter.action, label }, ...(groups[0]?.actions?.slice(1) ?? [])],
            })}
          />
        </EditorPanel>
      )}

      {groups.length > (homeCta ? 1 : 0) && (
        <EditorPanel title="Các nhóm trong phần này" icon={Layers}>
          {groups.map((group, index) => {
            if ((homeEvent && index === 1) || (homeCta && index === 0)) return null;
            const update = (patch: Partial<GroupItem>) => onChange("groups", groups.map((item, position) => position === index ? { ...item, ...patch } : item));

            return (
              <div key={index} className="space-y-3 rounded-lg border border-border bg-card p-3">
                <div className="flex items-center gap-3">
                  {pageSlug === "home" && sectionKey === "event" && index === 0 && group.imageUrl && <ContentThumbnail url={group.imageUrl} className="h-10 w-14" sizes="56px" />}
                  <p className="text-sm font-semibold text-primary">{group.title || group.badge || "Nhóm nội dung"}</p>
                </div>
                <div className="grid gap-3 @sm:grid-cols-2">
                  <ContentInput label="Tên nhóm" value={group.title} onChange={(title) => update({ title })} />
                  <ContentInput label="Dòng chữ nhỏ của nhóm" value={group.badge} onChange={(badge) => update({ badge })} />
                </div>
                {group.description !== undefined && <ContentInput label="Mô tả nhóm" value={group.description} multiline onChange={(description) => update({ description })} />}
                {pageSlug === "home" && sectionKey === "event" && index === 0 && <ImageField label="Ảnh minh họa" value={group.imageUrl ?? ""} onChange={(imageUrl) => update({ imageUrl })} />}
                {pageSlug === "home" && sectionKey === "showcase" && group.actions?.map((action, position) => (
                  <IconPicker key={position} label={`Biểu tượng nút ${action.label}`} value={action.icon} onChange={(icon) => update({
                    actions: group.actions?.map((item, current) => current === position ? { ...item, icon } : item),
                  })} />
                ))}
              </div>
            );
          })}
        </EditorPanel>
      )}
    </div>
  );
}
