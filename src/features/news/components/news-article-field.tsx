"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const Ckeditor = dynamic(() => import("./news-ckeditor"), {
  ssr: false,
  loading: () => <div role="status" className="min-h-80 rounded-lg border border-border bg-muted/20 p-3 text-sm text-muted-foreground">Đang mở trình soạn thảo…</div>,
});

const licenseKey = process.env.NEXT_PUBLIC_CKEDITOR_LICENSE_KEY || (process.env.NODE_ENV === "development" ? "GPL" : "");

export function NewsArticleField({ name, label, value, initialHtml, disabled }: {
  name: string;
  label: string;
  value: string;
  initialHtml: string;
  disabled: boolean;
}) {
  const [content, setContent] = useState(value);
  return (
    <div className="min-w-0 space-y-2 sm:col-span-2" role="group" aria-label={label}>
      <p className="text-sm font-semibold">{label}</p>
      {licenseKey ? (
        <>
          <input type="hidden" name={name} value={content} />
          <Ckeditor initialHtml={initialHtml} licenseKey={licenseKey} disabled={disabled} onChange={(html) => setContent(html ?? value)} />
        </>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">CKEditor chưa được kích hoạt. Có thể lưu nội dung bằng ô văn bản bên dưới.</p>
          <textarea name={name} aria-label={label} rows={10} defaultValue={value} className="w-full rounded-lg border border-input bg-background p-3 text-sm" />
        </>
      )}
    </div>
  );
}
