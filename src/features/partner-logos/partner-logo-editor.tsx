"use client";

import { useState, type FormEvent } from "react";
import Link from "@/components/ui/app-link";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import type { PartnerLogoItem } from "@/components/common/partner-logo-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import {
  ImageField,
  ImageUploadScope,
  useImageUploadStatus,
} from "@/features/media/components/image-field";
import { imagePreviewSource } from "@/features/media/image-preview-source";
import { createOrganizationAction } from "@/features/pages/actions/master-data.actions";
import { cn } from "@/lib/utils";
import { LogoGroupsSection } from "./logo-groups-section";
import { getVisibleLogoGroups, type PartnerLogoGroup } from "./partner-logo-groups";
import { savePartnerLogoGroupsAction } from "./partner-logos.actions";
import { useOperationFeedback } from "@/components/ui/operation-feedback";

type LogoPage = { slug: string; name: string };
type Feedback = { message: string; error?: boolean };

export function PartnerLogoEditor({
  initialGroups,
  initialLogos,
  pages,
}: {
  initialGroups: PartnerLogoGroup[];
  initialLogos: PartnerLogoItem[];
  pages: LogoPage[];
}) {
  const [saved, setSaved] = useState(initialGroups);
  const [groups, setGroups] = useState(initialGroups);
  const [logos, setLogos] = useState(initialLogos);
  const [selectedId, setSelectedId] = useState(initialGroups[0]?.id);
  const [previewPage, setPreviewPage] = useState("home");
  const [feedback, setFeedback] = useState<Feedback>();
  const [saving, setSaving] = useState(false);
  const [addingLogo, setAddingLogo] = useState(false);
  const operations = useOperationFeedback();
  const { uploading, reportUpload } = useImageUploadStatus();
  const selected = groups.find(({ id }) => id === selectedId) ?? groups[0];
  const dirty = JSON.stringify(groups) !== JSON.stringify(saved);
  const preview = getVisibleLogoGroups(groups, logos, previewPage);
  const logoIds = new Set(logos.map(({ id }) => id));
  const pageNames = new Map(pages.map(({ slug, name }) => [slug, name]));

  function updateGroup(id: string, update: Partial<PartnerLogoGroup>) {
    setGroups((current) =>
      current.map((group) => (group.id === id ? { ...group, ...update } : group))
    );
    setFeedback(undefined);
  }

  function addGroup() {
    const id = crypto.randomUUID();
    setGroups((current) => [...current, { id, title: "Nhóm logo mới", logoIds: [], pages: [] }]);
    setSelectedId(id);
    setFeedback(undefined);
  }

  async function save() {
    if (saving || addingLogo || uploading) return;
    setSaving(true);
    setFeedback(undefined);
    const operation = operations?.begin("Đang lưu nhóm logo…");
    try {
      const result = await savePartnerLogoGroupsAction(
        groups.map((group) => ({
          ...group,
          logoIds: group.logoIds.filter((id) => logoIds.has(id)),
        }))
      );
      if (!result.success) {
        operation?.error("Lưu logo thất bại");
        setFeedback({ message: result.error, error: true });
        return;
      }
      setSaved(result.data);
      setGroups(result.data);
      setFeedback({ message: "Đã lưu các nhóm logo." });
      operation?.success("Đã cập nhật nhóm logo");
    } catch {
      operation?.error("Lưu logo thất bại");
      setFeedback({ message: "Chưa lưu được nhóm logo. Hãy thử lại.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl">
            Logo đối tác
          </h1>
          <p className="text-sm text-muted-foreground">
            Tạo nhóm, chọn logo và chọn các trang sẽ hiển thị nhóm đó.
          </p>
        </div>
        <Link
          href="/admin/data?tab=organizations"
          className={buttonVariants({ variant: "outline" })}
        >
          Sửa thông tin từng đối tác
        </Link>
      </div>

      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 shadow-sm">
        <p
          role={feedback?.error ? "alert" : "status"}
          className={cn("text-sm", feedback?.error ? "text-destructive" : "text-muted-foreground")}
        >
          {feedback?.message ??
            (dirty ? "Có thay đổi chưa lưu" : "Trang chủ hiển thị mọi nhóm có logo.")}
        </p>
        <div className="flex flex-wrap gap-2">
          {dirty && (
            <Button
              type="button"
              variant="ghost"
              disabled={saving || addingLogo || uploading}
              onClick={() => {
                setGroups(saved);
                setFeedback(undefined);
              }}
            >
              Hoàn tác
            </Button>
          )}
          <Button
            type="button"
            onClick={save}
            loading={saving || addingLogo || uploading}
            disabled={!dirty}
          >
            <Save className="size-4" aria-hidden />
            {saving ? "Đang lưu…" : addingLogo || uploading ? "Đang xử lý logo…" : "Lưu nhóm logo"}
          </Button>
        </div>
      </div>

      <fieldset
        disabled={saving}
        className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(15rem,1fr)_minmax(0,2.5fr)]"
      >
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <h2 className="font-semibold text-primary">Nhóm logo</h2>
          {groups.length === 0 && (
            <p className="text-sm text-muted-foreground">Chưa có nhóm logo.</p>
          )}
          <ul className="space-y-2">
            {groups.map((group) => (
              <li key={group.id}>
                <button
                  type="button"
                  disabled={addingLogo || uploading}
                  aria-pressed={selected?.id === group.id}
                  onClick={() => setSelectedId(group.id)}
                  className="w-full rounded-lg border border-border p-3 text-left hover:border-primary/50 aria-pressed:border-primary/50 aria-pressed:bg-primary/10"
                >
                  <span className="block break-words text-sm font-semibold">
                    {group.title || "Nhóm chưa đặt tên"}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {group.logoIds.filter((id) => logoIds.has(id)).length} logo ·{" "}
                    {[
                      "Trang chủ",
                      ...group.pages.flatMap((slug) => pageNames.get(slug) ?? []),
                    ].join(", ")}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            disabled={addingLogo || uploading}
            onClick={addGroup}
            className="w-full"
          >
            <Plus className="size-4" aria-hidden />
            Thêm nhóm logo
          </Button>
        </div>

        <ImageUploadScope.Provider value={reportUpload}>
          {selected && (
            <LogoGroupFields
              key={selected.id}
              group={selected}
              pages={pages}
              logos={logos}
              uploading={uploading}
              addingLogo={addingLogo}
              onAdding={setAddingLogo}
              onChange={(update) => updateGroup(selected.id, update)}
              onCreate={(logo) => {
                setLogos((current) => [...current, logo]);
                setGroups((current) =>
                  current.map((group) =>
                    group.id === selected.id
                      ? { ...group, logoIds: [...group.logoIds, logo.id] }
                      : group
                  )
                );
                setFeedback(undefined);
              }}
              onRemove={() => {
                setGroups((current) => current.filter(({ id }) => id !== selected.id));
                setFeedback(undefined);
              }}
            />
          )}
        </ImageUploadScope.Provider>
      </fieldset>

      <section
        className="overflow-hidden rounded-xl border border-border bg-card"
        aria-label="Xem trước logo"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          <h2 className="font-semibold text-primary">Xem trước trên website</h2>
          <select
            aria-label="Trang xem trước"
            className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
            value={previewPage}
            onChange={(event) => setPreviewPage(event.target.value)}
          >
            <option value="home">Trang chủ</option>
            {pages.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </div>
        {preview.length ? (
          <LogoGroupsSection groups={preview} anchor="xem-truoc-logo" />
        ) : (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Trang này chưa có nhóm logo để hiển thị.
          </p>
        )}
      </section>
    </div>
  );
}

function LogoGroupFields({
  group,
  logos,
  pages,
  uploading,
  addingLogo,
  onChange,
  onCreate,
  onRemove,
  onAdding,
}: {
  group: PartnerLogoGroup;
  logos: PartnerLogoItem[];
  pages: LogoPage[];
  uploading: boolean;
  addingLogo: boolean;
  onChange: (update: Partial<PartnerLogoGroup>) => void;
  onCreate: (logo: PartnerLogoItem) => void;
  onRemove: () => void;
  onAdding: (adding: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const term = query.trim().toLocaleLowerCase("vi");
  const matches = logos.filter(({ name, shortName }) =>
    `${name} ${shortName ?? ""}`.toLocaleLowerCase("vi").includes(term)
  );
  const selectedIds = new Set(group.logoIds);
  return (
    <div className="min-w-0 space-y-5 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-44 flex-1 gap-1.5 text-sm font-semibold">
          Tên nhóm logo
          <Input
            value={group.title}
            maxLength={160}
            onChange={(event) => onChange({ title: event.target.value })}
          />
        </label>
        <Button
          type="button"
          variant="ghost"
          disabled={uploading || addingLogo}
          className="text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="size-4" aria-hidden />
          Xóa nhóm
        </Button>
      </div>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Hiển thị trên trang</legend>
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm">
            <input type="checkbox" checked disabled className="size-4 accent-primary" />
            Trang chủ
          </label>
          {pages.map(({ slug, name }) => (
            <label
              key={slug}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm has-checked:border-primary/45 has-checked:bg-primary/5"
            >
              <input
                type="checkbox"
                checked={group.pages.includes(slug)}
                className="size-4 accent-primary"
                onChange={(event) =>
                  onChange({
                    pages: event.target.checked
                      ? [...group.pages, slug]
                      : group.pages.filter((page) => page !== slug),
                  })
                }
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="min-w-0 space-y-2">
        <legend className="text-sm font-semibold">Logo trong nhóm</legend>
        <Input
          type="search"
          aria-label="Tìm logo"
          placeholder="Tìm theo tên đối tác"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {matches.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {term ? "Không tìm thấy logo phù hợp." : "Chưa có logo để chọn."}
          </p>
        )}
        <ul className="grid max-h-72 gap-2 overflow-auto pr-1 md:grid-cols-2">
          {matches.map((logo) => (
            <li key={logo.id} className="min-w-0">
              <label className="flex h-full cursor-pointer items-center gap-2 rounded-lg border border-border p-2 text-sm has-checked:border-primary/45 has-checked:bg-primary/5">
                <input
                  type="checkbox"
                  checked={selectedIds.has(logo.id)}
                  className="size-4 shrink-0 accent-primary"
                  onChange={(event) =>
                    onChange({
                      logoIds: event.target.checked
                        ? [...group.logoIds, logo.id]
                        : group.logoIds.filter((id) => id !== logo.id),
                    })
                  }
                />
                <ContentThumbnail
                  url={logo.logoUrl}
                  contain
                  className="h-9 w-12 shrink-0"
                  sizes="48px"
                />
                <span className="min-w-0 break-words">{logo.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      {showCreate ? (
        <NewLogoForm
          uploading={uploading}
          onAdding={onAdding}
          onClose={() => setShowCreate(false)}
          onCreate={(logo) => {
            onCreate(logo);
            setQuery("");
            setShowCreate(false);
          }}
        />
      ) : (
        <Button type="button" variant="outline" onClick={() => setShowCreate(true)}>
          <ImagePlus className="size-4" aria-hidden />
          Tải logo mới
        </Button>
      )}
    </div>
  );
}

function NewLogoForm({
  uploading,
  onCreate,
  onClose,
  onAdding,
}: {
  uploading: boolean;
  onCreate: (logo: PartnerLogoItem) => void;
  onClose: () => void;
  onAdding: (adding: boolean) => void;
}) {
  const [logoUrl, setLogoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || uploading) return;
    const image = imagePreviewSource(logoUrl.trim());
    if (!image) {
      setError("Dùng đường dẫn ảnh nội bộ hoặc đường dẫn bắt đầu bằng https://.");
      return;
    }
    const values = new FormData(event.currentTarget);
    setSaving(true);
    onAdding(true);
    setError(undefined);
    try {
      const result = await createOrganizationAction({
        name: String(values.get("name")).trim(),
        websiteUrl: String(values.get("websiteUrl")).trim(),
        logoUrl: image,
        category: "COMPANION",
      });
      if (!result.success || !result.data) {
        setError(result.error || "Chưa thêm được logo.");
        return;
      }
      const { id, name, shortName, websiteUrl, logoUrl: url } = result.data;
      onCreate({
        id,
        name,
        shortName: shortName ?? undefined,
        websiteUrl: websiteUrl ?? undefined,
        logoUrl: url,
      });
    } catch {
      setError("Chưa thêm được logo. Hãy thử lại.");
    } finally {
      setSaving(false);
      onAdding(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-lg border border-border bg-muted/40 p-3">
      <fieldset disabled={saving} className="space-y-3">
        <legend className="text-sm font-semibold">
          Thêm logo vào danh mục và chọn cho nhóm này
        </legend>
        <label className="grid gap-1 text-sm">
          Tên đơn vị <Input name="name" required />
        </label>
        <label className="grid gap-1 text-sm">
          Website <Input name="websiteUrl" type="url" placeholder="https://…" />
        </label>
        <ImageField label="Ảnh logo" value={logoUrl} required onChange={setLogoUrl} />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" loading={saving || uploading}>
            Thêm logo
          </Button>
          <Button type="button" variant="ghost" disabled={saving || uploading} onClick={onClose}>
            Hủy
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
