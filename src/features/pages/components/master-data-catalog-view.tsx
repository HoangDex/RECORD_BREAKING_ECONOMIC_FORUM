"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "@/components/ui/app-link";
import { useRouter } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowUpDown, Info, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { articleAdsCatalogPath } from "@/features/news/data/news-advertisements";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CatalogInput, formValues } from "./master-data-catalog-form";
import type { MasterDataOverview } from "../types/master-data.types";
import { catalogTabs, getCatalog, type CatalogField, type CatalogRecord, type CatalogTab } from "./master-data-catalog-config";

type CatalogDialog =
  | { kind: "detail" | "delete"; record: CatalogRecord }
  | { kind: "form"; record?: CatalogRecord; fields?: CatalogField[]; loadError?: string };

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d");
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
  const { newFields, save } = catalog;
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<CatalogDialog | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const operations = useOperationFeedback();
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
    if (!record.fields) return;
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
    if (pending || uploading || !save || dialog?.kind !== "form" || !dialog.fields) return;
    const id = dialog.record?.id ?? null;
    const values = formValues(dialog.fields, new FormData(event.currentTarget), !!id);
    if (id && Object.keys(values).length === 0) {
      setDialog(null);
      return;
    }

    setError("");
    startTransition(async () => {
      const operation = operations?.begin(id ? "Đang lưu danh mục…" : "Đang tạo mục mới…");
      try {
        const result = await save(id, values);
        if (!result.success) {
          setError(result.error || "Chưa lưu được thay đổi.");
          operation?.error("Lưu danh mục thất bại");
          return;
        }
        operation?.success(id ? "Đã cập nhật mục trong danh mục" : "Đã tạo mục mới");
        router.refresh();
        setDialog(null);
        setNotice(id ? "Đã lưu thay đổi." : "Đã thêm vào danh mục.");
      } catch {
        operation?.error("Lưu danh mục thất bại");
        setError("Chưa lưu được thay đổi. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  function remove(record: CatalogRecord) {
    if (pending) return;
    setError("");
    startTransition(async () => {
      const operation = operations?.begin("Đang xóa mục khỏi danh mục…");
      try {
        const result = await catalog.remove(record.id);
        if (!result.success) {
          operation?.error("Xóa danh mục thất bại");
          setError(result.error || "Chưa xóa được mục này.");
          return;
        }
        operation?.success("Đã xóa mục");
        router.refresh();
        setDialog(null);
        setNotice("Đã xóa khỏi danh mục.");
      } catch {
        operation?.error("Xóa danh mục thất bại");
        setError("Chưa xóa được mục này. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  return (
    <section aria-labelledby="catalog-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="catalog-title" className="font-serif text-xl font-bold text-primary">{catalogTabs[tab]}</h2>
        {catalog.editorUrl ? (
          <div className="flex flex-wrap items-center gap-2">
            {tab === "news" && (
              <Link href={articleAdsCatalogPath} className={buttonVariants({ variant: "outline", className: "h-10" })}>
                Quảng cáo tin tức
              </Link>
            )}
            <Link href={catalog.editorUrl} className={buttonVariants({ className: "h-10" })}>
              <Plus className="size-4" aria-hidden />
              Thêm {catalog.singular}
            </Link>
          </div>
        ) : newFields && (
          <div className="flex flex-wrap items-center gap-2">
            {tab === "forum-sessions" && (
              <Link href="/admin/pages/forum?section=sessions" className={buttonVariants({ variant: "outline", className: "h-10" })}>
                <ArrowUpDown className="size-4" aria-hidden />
                Sắp xếp phiên
              </Link>
            )}
            <Button type="button" className="h-10" disabled={pending} onClick={() => open({ kind: "form", fields: newFields() })}>
              <Plus className="size-4" aria-hidden />
              Thêm {catalog.singular}
            </Button>
          </div>
        )}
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
              {record.editorUrl ? (
                <Link href={record.editorUrl} prefetch={false} className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
                  aria-label={`Sửa ${record.title}`} title="Sửa bài viết">
                  <Pencil aria-hidden />
                </Link>
              ) : (
                <Button type="button" size="icon-lg" variant="ghost" disabled={pending} aria-label={`Sửa ${record.title}`} title="Sửa"
                  onClick={() => void edit(record)}>
                  <Pencil aria-hidden />
                </Button>
              )}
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
          <Dialog.Popup className="hef-admin-scope fixed inset-x-3 top-1/2 z-50 mx-auto flex max-h-[calc(100dvh-1.5rem)] max-w-2xl -translate-y-1/2 flex-col overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl sm:p-5">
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
                      <Button type="button" variant="destructive" loading={pending} className="h-10" onClick={() => remove(dialog.record)}>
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
                        <Button type="submit" className="h-10" loading={pending || uploading}>{pending ? "Đang lưu…" : uploading ? "Đang tải ảnh…" : "Lưu"}</Button>
                      </div>
                    </form>
                  ) : !dialogError && <LoadingStatus label="Đang tải nội dung…" />
                )}
              </>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
