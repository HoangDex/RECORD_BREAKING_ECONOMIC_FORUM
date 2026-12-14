"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

const NewsJodit = dynamic(() => import("./news-jodit"), {
  ssr: false,
  loading: () => <div role="status" className="min-h-80 rounded-lg border border-border bg-muted/20 p-3 text-sm text-muted-foreground">Đang mở trình soạn thảo…</div>,
});

export function NewsArticleField({ name, label, value, initialHtml, disabled }: {
  name: string;
  label: string;
  value: string;
  initialHtml: string;
  disabled: boolean;
}) {
  const [content, setContent] = useState(value);
  const updateContent = useCallback((html: string | null) => setContent(html ?? value), [value]);
  return (
    <div className="min-w-0 space-y-2 sm:col-span-2" role="group" aria-label={label}>
      <p className="text-sm font-semibold">{label}</p>
      <input type="hidden" name={name} value={content} />
      <NewsJodit initialHtml={initialHtml} disabled={disabled} onChange={updateContent} />
    </div>
  );
}
