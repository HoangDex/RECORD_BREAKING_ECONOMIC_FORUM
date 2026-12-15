"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LanguageProvider } from "@/features/i18n/client";
import { LoadingStatus } from "@/components/ui/loading";
import { renderSectionPreview } from "../../actions/section-preview.actions";

export function SectionPreviewDocument({
  initialContent,
  pageId,
  sectionId,
  fullPage,
  header,
  footer,
}: {
  initialContent: ReactNode;
  pageId: string;
  sectionId: string;
  fullPage: boolean;
  header?: ReactNode;
  footer?: ReactNode;
}) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string>();
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let revision = 0;

    function receiveUpdate(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type === "hef:preview:connect") {
        window.parent.postMessage({ type: "hef:preview:ready" }, window.location.origin);
        return;
      }
      if (event.data?.type !== "hef:preview:update") return;

      const request = ++revision;
      setUpdating(true);
      void renderSectionPreview(pageId, sectionId, event.data.changes, fullPage)
        .then((result) => {
          if (request !== revision) return;
          setError(result.error);
          if ("content" in result) setContent(result.content);
        })
        .catch(() => {
          if (request === revision) setError("Không thể tải nội dung xem trước.");
        })
        .finally(() => {
          if (request === revision) setUpdating(false);
        });
    }

    window.addEventListener("message", receiveUpdate);
    window.parent.postMessage({ type: "hef:preview:ready" }, window.location.origin);
    return () => {
      revision += 1;
      window.removeEventListener("message", receiveUpdate);
    };
  }, [fullPage, pageId, sectionId]);

  return (
    <LanguageProvider>
      <div
        className="flex min-h-dvh flex-col"
        aria-busy={updating}
        onClickCapture={(event) => {
          if (!(event.target instanceof Element)) return;
          const link = event.target.closest("a[href]");
          if (link && !link.getAttribute("href")?.startsWith("#")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onAuxClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]")) event.preventDefault();
        }}
        onSubmitCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {header}
        {error && <p role="alert" className="border-b border-border p-3 text-sm text-destructive">{error}</p>}
        {updating && (
          <LoadingStatus label="Đang cập nhật bản xem trước…" className="pointer-events-none fixed left-1/2 top-3 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-3 py-2 shadow-sm" />
        )}
        {fullPage ? <main className="flex-1">{content}</main> : (
        <main className="group my-auto w-full [&>div:has([data-cms-preview-block])]:min-h-0 [&>div:has([data-cms-preview-block])]:py-0">
          {content}
          <p className="p-6 text-center text-sm text-muted-foreground group-has-[[data-cms-preview-block]]:hidden">
            Phần này chưa được hiển thị trên website.
          </p>
        </main>
        )}
        {footer}
      </div>
    </LanguageProvider>
  );
}
