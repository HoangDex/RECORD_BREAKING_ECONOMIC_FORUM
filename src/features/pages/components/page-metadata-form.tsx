"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageField, ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { useUpdatePageMutation } from "../hooks/use-page-sections-query";
import type { PageEntity, PageSeoProps } from "../types/page.types";

const label = "block space-y-1.5 text-sm font-medium";

export function PageMetadataForm({ page, publicUrl }: { page: PageEntity; publicUrl: string }) {
  const [metadata, setMetadata] = useState<PageSeoProps>(page.seoProps ?? {});
  const [keywords, setKeywords] = useState(page.seoProps?.keywords?.join(", ") ?? "");
  const [saved, setSaved] = useState(false);
  const mutation = useUpdatePageMutation(page.id);
  const { uploading, reportUpload } = useImageUploadStatus();

  function update(patch: Partial<PageSeoProps>) {
    setSaved(false);
    mutation.reset();
    setMetadata((current) => ({ ...current, ...patch }));
  }

  return (
    <form
      className="max-w-4xl space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (mutation.isPending || uploading) return;
        const words = [...new Set(keywords.split(",").map((value) => value.trim()).filter(Boolean))];
        setSaved(false);
        mutation.mutate({ seoProps: { ...metadata, keywords: words.length ? words : undefined } }, {
          onSuccess(updated) {
            setMetadata(updated.seoProps ?? {});
            setKeywords(updated.seoProps?.keywords?.join(", ") ?? "");
            setSaved(true);
          },
        });
      }}
    >
      <div className="space-y-1">
        <h2 className="font-serif text-xl font-bold text-brand-primary-text">Thông tin tìm kiếm và chia sẻ</h2>
        <p className="text-sm text-muted-foreground">Thông tin dành riêng cho trang {publicUrl}. Có thể để trống để dùng nội dung mặc định.</p>
      </div>
      <ImageUploadScope.Provider value={reportUpload}>
        <fieldset disabled={mutation.isPending || uploading} className="space-y-3">
          <label className={label}>
            <span>Tiêu đề trên tab trình duyệt</span>
            <Input value={metadata.metaTitle ?? ""} maxLength={100} onChange={(event) => update({ metaTitle: event.target.value })} />
          </label>
          <label className={label}>
            <span>Mô tả tìm kiếm và chia sẻ</span>
            <textarea
              className="w-full rounded-lg border border-input bg-background p-3"
              rows={3}
              maxLength={300}
              value={metadata.metaDescription ?? ""}
              onChange={(event) => update({ metaDescription: event.target.value })}
            />
          </label>
          <ImageField label="Ảnh khi chia sẻ trang" value={metadata.ogImage ?? ""} onChange={(ogImage) => update({ ogImage })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              <span>Từ khóa</span>
              <Input value={keywords} placeholder="Ngăn cách bằng dấu phẩy" onChange={(event) => {
                setSaved(false);
                mutation.reset();
                setKeywords(event.target.value);
              }} />
            </label>
            <label className={label}>
              <span>Đường dẫn chính của trang</span>
              <Input type="url" placeholder="https://..." value={metadata.canonicalUrl ?? ""} onChange={(event) => update({ canonicalUrl: event.target.value })} />
            </label>
          </div>
        </fieldset>
      </ImageUploadScope.Provider>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={mutation.isPending || uploading}>
          {uploading ? "Đang tải ảnh…" : mutation.isPending ? "Đang lưu…" : "Lưu thông tin trang"}
        </Button>
        {saved && <p role="status" className="text-sm text-primary">Đã lưu thông tin trang.</p>}
        {mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
      </div>
    </form>
  );
}
