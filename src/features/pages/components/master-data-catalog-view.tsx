"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { Info, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ImageField, ImageGalleryField, ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { NewsArticleField } from "@/features/news/components/news-article-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { MasterDataOverview } from "../types/master-data.types";
import { catalogTabs, getCatalog, type CatalogField, type CatalogRecord, type CatalogTab } from "./master-data-catalog-config";

type CatalogDialog =
  | { kind: "detail" | "delete"; record: CatalogRecord }
  | { kind: "form"; record?: CatalogRecord; fields?: CatalogField[]; loadError?: string };

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d");
}

function readValue(field: CatalogField, form?: FormData) {
  if (field.type === "checkbox") return form ? form.has(field.name) : !!field.value;
  if (field.type === "checks") return form ? form.getAll(field.name).map(String) : field.value ?? [];
  if (field.type === "lines" || field.type === "gallery") {
    const lines = form ? String(form.get(field.name) ?? "").split(/\r?\n/) : field.value;
    return Array.isArray(lines) ? lines.map((line) => line.trim()).filter(Boolean) : [];
  }
  const value = String((form ? form.get(field.name) : field.value) ?? "");
  const text = field.type === "textarea" || field.type === "article" ? value : value.trim();
  if (field.type === "number") return text ? Number(text) : undefined;
  if (field.type === "datetime-local") return text ? `${text}+07:00` : undefined;
  if (field.name === "slug") return text || undefined;
  return text;
}

function formValues(fields: CatalogField[], form: FormData, editing: boolean) {
  return Object.fromEntries(fields.flatMap((field) => {
    const value = readValue(field, form);
    if (value === undefined || (!editing && value === "" && !field.required)) return [];
    if (editing && JSON.stringify(value) === JSON.stringify(readValue(field))) return [];
    return [[field.name, value]];
  }));
}

const formControl = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";

function CatalogInput({ field, pending }: { field: CatalogField; pending: boolean }) {
  const value = String(field.value ?? "");
  const [image, setImage] = useState(value);
  const isLong = field.type === "textarea" || field.type === "lines";

  if (field.type === "article") {
    return <NewsArticleField name={field.name} label={field.label} value={value} initialHtml={field.editorHtml ?? ""} disabled={pending} />;
  }

  if (field.type === "image") {
    return (
      <div className="sm:col-span-2">
        <ImageField name={field.name} label={field.label} value={image} onChange={setImage} required={field.required} />
      </div>
    );
  }
  if (field.type === "gallery") {
    return <ImageGalleryField name={field.name} label={field.label} initial={Array.isArray(field.value) ? field.value : []} />;
  }

  if (field.type === "checks") {
    const selected = Array.isArray(field.value) ? field.value : [];
    return (
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">{field.label}</legend>
        {field.options?.length ? (
          <div className="grid max-h-48 gap-2 overflow-auto rounded-lg border border-border bg-background p-3 sm:grid-cols-2">
            {field.options.map((option) => (
              <label key={option.id} className="flex items-center gap-2 text-xs">
                <input name={field.name} type="checkbox" value={option.id} defaultChecked={selected.includes(option.id)} className="accent-primary" />
                {option.avatarUrl && <ContentThumbnail url={option.avatarUrl} className="size-8" sizes="32px" />}
                <span>{option.name}</span>
              </label>
            ))}
          </div>
        ) : <p className="text-xs text-muted-foreground">Chưa có mục nào để chọn.</p>}
      </fieldset>
    );
  }

  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 self-end py-2 text-sm font-medium">
        <input name={field.name} type="checkbox" defaultChecked={!!field.value} className="size-4 accent-primary" />
        {field.label}
      </label>
    );
  }

  return (
    <label className={cn("grid gap-1.5 text-sm font-medium", isLong && "sm:col-span-2")}>
      <span>{field.label}</span>
      {field.type === "select" ? (
        <select name={field.name} defaultValue={value} required={field.required} className={formControl}>
          <option value="">{field.emptyLabel ?? `Chọn ${field.label.toLowerCase()}`}</option>
          {field.options?.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select>
      ) : isLong ? (
        <textarea
          name={field.name}
          rows={field.name === "content" ? 10 : 3}
          required={field.required}
          defaultValue={Array.isArray(field.value) ? field.value.join("\n") : value}
          className={formControl}
        />
      ) : (
        <Input name={field.name} type={field.type ?? "text"} min={field.min} required={field.required} defaultValue={value} className="h-10 bg-background" />
      )}
    </label>
  );
}

export function MasterDataCatalogView({ data, activeTab }: { data: MasterDataOverview; activeTab: CatalogTab }) {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <h1 className="font-serif text-3xl font-bold text-primary">Danh mục</h1>
      <nav aria-label="Danh mục" className="flex flex-wrap gap-1 rounded-xl border border-border bg-card p-2">
        {Object.entries(catalogTabs).map(([key, name]) => (
          <Link
            key={key}
            href={`/admin/data?tab=${key}`}
            scroll={false}
            aria-current={key === activeTab ? "page" : undefined}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            {name}
          </Link>
        ))}
      </nav>
      <CatalogPanel key={activeTab} tab={activeTab} data={data} />
    </div>
  );
}

function CatalogPanel({ tab, data }: { tab: CatalogTab; data: MasterDataOverview }) {
  const router = useRouter();
  const catalog = useMemo(() => getCatalog(tab, data), [tab, data]);
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<CatalogDialog | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const { uploading, reportUpload } = useImageUploadStatus();
  const dialogError = error || (dialog?.kind === "form" ? dialog.loadError : undefined);
  const detail = dialog?.kind === "detail"
    ? catalog.records.find(({ id }) => id === dialog.record.id) ?? dialog.record
    : null;
  const term = normalizeSearch(query.trim());
  const records = catalog.records.filter((item) =>
    normalizeSearch([item.title, item.summary, item.status, ...item.metadata.map(({ value }) => value)].join(" ")).includes(term),
  );
  const hasImages = catalog.records.some((record) => record.image);

  function open(next: CatalogDialog) {
    setDialog(next);
    setError("");
    setNotice("");
  }

  async function edit(record: CatalogRecord) {
    const loading: CatalogDialog = { kind: "form", record };
    open(loading);
    try {
      const fields = await record.fields();
      setDialog((current) => current === loading ? { ...loading, fields } : current);
    } catch (cause) {
      const loadError = cause instanceof Error ? cause.message : "Chưa tải được nội dung.";
      setDialog((current) => current === loading ? { ...loading, loadError } : current);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || uploading || dialog?.kind !== "form" || !dialog.fields) return;
    const id = dialog.record?.id ?? null;
    const values = formValues(dialog.fields, new FormData(event.currentTarget), !!id);
    if (id && Object.keys(values).length === 0) {
      setDialog(null);
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        const result = await catalog.save(id, values);
        if (!result.success) {
          setError(result.error || "Chưa lưu được thay đổi.");
          return;
        }
        router.refresh();
        setDialog(null);
        setNotice(id ? "Đã lưu thay đổi." : "Đã thêm vào danh mục.");
      } catch {
        setError("Chưa lưu được thay đổi. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  function remove(record: CatalogRecord) {
    if (pending) return;
    setError("");
    startTransition(async () => {
      try {
        const result = await catalog.remove(record.id);
        if (!result.success) {
          setError(result.error || "Chưa xóa được mục này.");
          return;
        }
        router.refresh();
        setDialog(null);
        setNotice("Đã xóa khỏi danh mục.");
      } catch {
        setError("Chưa xóa được mục này. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  return (
    <section aria-labelledby="catalog-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="catalog-title" className="font-serif text-xl font-bold text-primary">{catalogTabs[tab]}</h2>
        <Button type="button" className="h-10" disabled={pending} onClick={() => open({ kind: "form", fields: catalog.newFields() })}>
          <Plus className="size-4" aria-hidden />
          Thêm {catalog.singular}
        </Button>
      </div>
      <label className="relative block max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden />
        <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Tìm theo tên hoặc mã quản lý" aria-label="Tìm trong danh mục" className="h-10 bg-card pl-9" />
      </label>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}

      <ul className={hasImages ? "grid gap-3 md:grid-cols-2" : "divide-y divide-border rounded-xl border border-border bg-card"}>
        {records.map((record) => (
          <li key={record.id} className={cn("flex flex-wrap items-center justify-between gap-2 p-3 sm:px-4", hasImages && "rounded-xl border border-border bg-card")}>
            <div className={cn("flex min-w-0 flex-1 items-center gap-3", hasImages ? "basis-full" : "basis-full sm:basis-[15rem]")}>
              {record.image && <ContentThumbnail {...record.image} className="h-16 w-20 sm:h-18 sm:w-24" />}
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm leading-snug font-semibold text-primary">{record.title}</h3>
                {record.summary && <p className="text-xs text-muted-foreground">{record.summary}</p>}
              </div>
            </div>
            {record.status && <Badge variant="outline" className="h-auto">{record.status}</Badge>}
            <div className="ml-auto flex shrink-0 items-center gap-1">
              <Button type="button" size="icon-lg" variant="ghost" disabled={pending} aria-label={`Thông tin ${record.title}`} title="Xem thông tin"
                onClick={() => open({ kind: "detail", record })}>
                <Info aria-hidden />
              </Button>
              <Button type="button" size="icon-lg" variant="ghost" disabled={pending} aria-label={`Sửa ${record.title}`} title="Sửa"
                onClick={() => void edit(record)}>
                <Pencil aria-hidden />
              </Button>
              <Button type="button" size="icon-lg" variant="ghost" disabled={pending} className="text-destructive" aria-label={`Xóa ${record.title}`} title="Xóa"
                onClick={() => open({ kind: "delete", record })}>
                <Trash2 aria-hidden />
              </Button>
            </div>
          </li>
        ))}
        {!records.length && <li className="col-span-full px-4 py-8 text-center text-sm text-muted-foreground">
          {term ? "Không tìm thấy kết quả phù hợp." : "Danh mục này đang trống."}
        </li>}
      </ul>

      <Dialog.Root open={!!dialog} onOpenChange={(open) => { if (!open && !pending && !uploading) setDialog(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
          <Dialog.Popup className={cn("hef-admin-scope fixed inset-x-3 top-1/2 z-50 mx-auto flex max-h-[calc(100dvh-1.5rem)] -translate-y-1/2 flex-col overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl sm:p-5",
            tab === "news" && dialog?.kind === "form" ? "max-w-4xl" : "max-w-2xl",
          )}>
            {dialog && (
              <>
                <div className="mb-4 flex items-start justify-between gap-3">
                  <Dialog.Title className="font-serif text-xl font-bold text-primary">
                    {dialog.kind === "detail" ? detail?.title
                      : dialog.kind === "delete" ? `Xóa ${catalog.singular}`
                      : dialog.record ? `Sửa ${catalog.singular}` : `Thêm ${catalog.singular}`}
                  </Dialog.Title>
                  <Dialog.Close disabled={pending || uploading} className={buttonVariants({ variant: "ghost", size: "icon-lg" })} aria-label="Đóng">
                    <X aria-hidden />
                  </Dialog.Close>
                </div>
                {dialogError && <p role="alert" className="mb-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{dialogError}</p>}
                {detail && (
                  <div className="space-y-4">
                    {detail.image?.url && <ContentThumbnail {...detail.image} className="h-44 w-full sm:h-52" sizes="(min-width: 640px) 620px, 90vw" />}
                    <dl className="grid gap-3 sm:grid-cols-2">
                      {detail.metadata.map(({ label, value }) => (
                        <div key={label} className="min-w-0 rounded-lg border border-border p-3">
                          <dt className="text-xs text-muted-foreground">{label}</dt>
                          <dd className="mt-1 break-words whitespace-pre-wrap text-sm font-medium">{value === "" || value == null ? "—" : value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                {dialog.kind === "delete" && (
                  <>
                    <Dialog.Description className="text-sm text-muted-foreground">
                      Xóa <strong className="text-foreground">{dialog.record.title}</strong> khỏi danh mục?
                    </Dialog.Description>
                    <div className="mt-5 flex justify-end gap-2">
                      <Button type="button" variant="outline" disabled={pending} className="h-10" onClick={() => setDialog(null)}>Hủy</Button>
                      <Button type="button" variant="destructive" disabled={pending} className="h-10" onClick={() => remove(dialog.record)}>
                        {pending ? "Đang xóa…" : "Xác nhận xóa"}
                      </Button>
                    </div>
                  </>
                )}
                {dialog.kind === "form" && (
                  dialog.fields ? (
                    <form onSubmit={submit}>
                      <ImageUploadScope.Provider value={reportUpload}>
                        <fieldset disabled={pending || uploading} className="grid gap-3 sm:grid-cols-2">
                          {dialog.fields.map((field) => <CatalogInput key={field.name} field={field} pending={pending} />)}
                        </fieldset>
                      </ImageUploadScope.Provider>
                      <div className="mt-5 flex justify-end gap-2 border-t border-border pt-4">
                        <Button type="button" variant="outline" className="h-10" disabled={pending || uploading} onClick={() => setDialog(null)}>Hủy</Button>
                        <Button type="submit" className="h-10" disabled={pending || uploading}>{pending ? "Đang lưu…" : "Lưu"}</Button>
                      </div>
                    </form>
                  ) : !dialogError && <p role="status" className="text-sm text-muted-foreground">Đang tải nội dung…</p>
                )}
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
