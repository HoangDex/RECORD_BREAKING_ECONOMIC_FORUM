"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LanguageProvider } from "@/features/i18n/client";
import { renderSectionPreview } from "../../actions/section-preview.actions";

export function SectionPreviewDocument({
  initialContent,
  pageId,
  sectionId,
  homeHero,
}: {
  initialContent: ReactNode;
  pageId: string;
  sectionId: string;
  homeHero: boolean;
}) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string>();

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
      void renderSectionPreview(pageId, sectionId, event.data.changes)
        .then((result) => {
          if (request !== revision) return;
          setError(result.error);
          if ("content" in result) setContent(result.content);
        })
        .catch(() => {
          if (request === revision) setError("Không thể tải nội dung xem trước.");
        });
    }

    window.addEventListener("message", receiveUpdate);
    window.parent.postMessage({ type: "hef:preview:ready" }, window.location.origin);
    return () => {
      revision += 1;
      window.removeEventListener("message", receiveUpdate);
    };
  }, [pageId, sectionId]);

  return (
    <LanguageProvider>
      <main
        className={homeHero ? "pt-16 sm:pt-20" : undefined}
        onClickCapture={(event) => {
          if (!(event.target instanceof Element)) return;
          const link = event.target.closest("a[href]");
          if (link && !link.getAttribute("href")?.startsWith("#")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        onSubmitCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        {error && <p role="alert" className="border-b border-border p-3 text-sm text-destructive">{error}</p>}
        <div className="group">
          {content}
          <p className="p-6 text-sm text-muted-foreground group-has-[[data-cms-preview-block]]:hidden">
            Phần này chưa được hiển thị trên website.
          </p>
        </div>
      </main>
    </LanguageProvider>
  );
}
