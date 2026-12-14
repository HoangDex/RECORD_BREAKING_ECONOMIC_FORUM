"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "@/components/ui/app-link";
import { useReplaceWithLoading } from "@/components/ui/navigation-loading";
import { ArrowLeft, Save } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { saveNewsEditor, type CatalogField } from "@/features/pages/components/master-data-catalog-config";
import { CatalogInput, formValues } from "@/features/pages/components/master-data-catalog-form";
import { newsCatalogPath } from "../data/news-editor-paths";

const contentFields = ["title", "excerpt", "content"];
const publicationFields = ["status", "categoryId", "slug", "publishedAt"];
const authorFields = ["coverImageUrl", "authorName", "authorTitle", "readingTimeMinutes"];

export function NewsEditorForm({ id, fields }: { id?: string; fields: CatalogField[] }) {
  const replace = useReplaceWithLoading();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const { uploading, reportUpload } = useImageUploadStatus();
  const heading = id ? "Sửa bài viết" : "Thêm bài viết";
  const fieldsByName = new Map(fields.map((field) => [field.name, field]));

  function renderFields(names: string[]) {
    return names.map((name) => {
      const field = fieldsByName.get(name);
      return field && <CatalogInput key={name} field={field} pending={pending} />;
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || uploading) return;

    const values = formValues(fields, new FormData(event.currentTarget), Boolean(id));
    if (id && Object.keys(values).length === 0) {
      replace(newsCatalogPath);
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        const result = await saveNewsEditor(id ?? null, values);
        if (!result.success) {
          setError(result.error || "Chưa lưu được bài viết.");
          return;
        }
        replace(newsCatalogPath);
      } catch {
        setError("Chưa lưu được bài viết. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  return (
    <form onSubmit={submit} aria-labelledby="news-editor-heading" className="mx-auto max-w-[1500px] space-y-4 pb-6">
      <div className="sticky top-0 z-20 rounded-xl border border-border bg-card px-3 py-3 shadow-sm sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link href={newsCatalogPath} className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2" })}>
              <ArrowLeft aria-hidden /> Danh sách bài viết
            </Link>
            <h1 id="news-editor-heading" className="mt-1 text-xl font-bold text-primary sm:text-2xl">{heading}</h1>
          </div>
          <Button type="submit" className="h-10 shrink-0" loading={pending || uploading}>
            <Save className="size-4" aria-hidden />
            {pending ? "Đang lưu…" : uploading ? "Đang tải tệp…" : "Lưu bài viết"}
          </Button>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <ImageUploadScope.Provider value={reportUpload}>
        <fieldset disabled={pending || uploading} className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,22rem)]">
          <div className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            {renderFields(contentFields)}
          </div>
          <aside className="grid min-w-0 gap-4">
            <section aria-labelledby="news-publication-heading" className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 id="news-publication-heading" className="font-semibold text-primary">Xuất bản</h2>
              {renderFields(publicationFields)}
            </section>
            <section aria-labelledby="news-details-heading" className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 id="news-details-heading" className="font-semibold text-primary">Thông tin bài viết</h2>
              {renderFields(authorFields)}
            </section>
          </aside>
        </fieldset>
      </ImageUploadScope.Provider>
    </form>
  );
}
