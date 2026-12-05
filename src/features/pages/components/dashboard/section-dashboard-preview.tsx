"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { ExternalLink, Maximize2, Monitor, Smartphone, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

const viewports = {
  desktop: { width: 1440, height: 900, name: "Máy tính" },
  mobile: { width: 390, height: 844, name: "Điện thoại" },
} as const;

type ViewMode = keyof typeof viewports;

interface PreviewProps {
  pageId: string;
  sectionId: string;
  changes: Record<string, unknown>;
  publicUrl?: string;
  isVisible: boolean;
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
}

function PreviewViewport({ src, mode, changes }: {
  src: string;
  mode: ViewMode;
  changes: Record<string, unknown>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const sentChanges = useRef(false);
  const [ready, setReady] = useState(false);
  const [scale, setScale] = useState(0);
  const { width, height, name } = viewports[mode];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / width));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [width]);

  useEffect(() => {
    function connect() {
      frameRef.current?.contentWindow?.postMessage({ type: "hef:preview:connect" }, window.location.origin);
    }

    function receiveReady(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === "hef:preview:ready") {
        window.clearInterval(connection);
        setReady(true);
      }
    }

    // The preview and the editor can finish loading in either order.
    const connection = window.setInterval(connect, 300);
    window.addEventListener("message", receiveReady);
    connect();
    return () => {
      window.clearInterval(connection);
      window.removeEventListener("message", receiveReady);
    };
  }, []);

  useEffect(() => {
    if (!ready || (!sentChanges.current && Object.keys(changes).length === 0)) return;
    const timeout = window.setTimeout(() => {
      frameRef.current?.contentWindow?.postMessage({ type: "hef:preview:update", changes }, window.location.origin);
      sentChanges.current = true;
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [changes, ready]);

  return (
    <div ref={containerRef} className="flex justify-center rounded-lg border border-border bg-muted/30">
      <div className="relative overflow-hidden bg-background" style={{ width: width * scale, height: height * scale }}>
        <iframe
          ref={frameRef}
          src={src}
          title={`Xem trước trên ${name.toLowerCase()}`}
          sandbox="allow-scripts allow-same-origin"
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}

export function SectionDashboardPreview({ pageId, sectionId, changes, publicUrl, isVisible, expanded, onExpandedChange }: PreviewProps) {
  const [mode, setMode] = useState<ViewMode>("desktop");
  const src = `/admin-preview/${encodeURIComponent(pageId)}/${encodeURIComponent(sectionId)}`;
  const modeButtons = (
    <div className="flex gap-1" role="group" aria-label="Kích thước xem trước">
      {(["desktop", "mobile"] as const).map((option) => {
        const Icon = option === "desktop" ? Monitor : Smartphone;
        const { name } = viewports[option];
        return (
          <Button
            key={option}
            type="button"
            size="icon"
            variant={mode === option ? "secondary" : "ghost"}
            aria-pressed={mode === option}
            aria-label={name}
            title={name}
            onClick={() => setMode(option)}
          >
            <Icon aria-hidden />
          </Button>
        );
      })}
    </div>
  );

  return (
    <Dialog.Root open={expanded} onOpenChange={onExpandedChange}>
      <div className="rounded-xl border border-border bg-card">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-border bg-card px-4 py-3">
          <h2 className="text-sm font-semibold text-primary">Xem trước nội dung</h2>
          <div className="flex items-center gap-1">
            {modeButtons}
            <Dialog.Trigger
              className={buttonVariants({ size: "icon", variant: "ghost" })}
              aria-label="Phóng to xem trước"
              title="Phóng to xem trước"
            >
              <Maximize2 aria-hidden />
            </Dialog.Trigger>
            {publicUrl && (
              <Link href={publicUrl} target="_blank" rel="noopener" aria-label="Xem trang trên website" title="Xem trang trên website" className={buttonVariants({ size: "icon", variant: "ghost" })}>
                <ExternalLink aria-hidden />
              </Link>
            )}
          </div>
        </div>
        <div className="space-y-2 p-3">
          {!isVisible && <p className="text-xs text-muted-foreground">Phần này đang ẩn trên website.</p>}
          {!expanded && <PreviewViewport src={src} mode={mode} changes={changes} />}
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
        <Dialog.Popup className="hef-admin-scope fixed inset-x-3 top-4 z-50 mx-auto max-h-[calc(100dvh-2rem)] max-w-6xl overflow-auto rounded-xl border border-border bg-card p-3 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Dialog.Title className="font-semibold text-primary">Xem trước nội dung</Dialog.Title>
            <div className="flex gap-1">
              {modeButtons}
              <Dialog.Close className={buttonVariants({ size: "icon", variant: "ghost" })} aria-label="Đóng xem trước">
                <X aria-hidden />
              </Dialog.Close>
            </div>
          </div>
          {expanded && <PreviewViewport src={src} mode={mode} changes={changes} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
