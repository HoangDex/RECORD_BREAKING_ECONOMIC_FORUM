"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { LoadingStatus } from "@/components/ui/loading";

const NewsJodit = dynamic(() => import("./news-jodit"), {
  ssr: false,
  loading: () => <LoadingStatus label="Đang mở trình soạn thảo…" className="min-h-80 justify-center rounded-lg border border-border bg-muted/20" />,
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
