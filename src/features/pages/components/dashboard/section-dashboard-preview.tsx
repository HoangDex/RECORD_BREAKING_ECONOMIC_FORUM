"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/ui/app-link";
import { Dialog } from "@base-ui/react/dialog";
import { ExternalLink, Maximize2, Monitor, RotateCw, Smartphone, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading";

const viewports = {
  desktop: { width: 1440, minWidth: 1024, height: 720, name: "Máy tính" },
  mobile: { width: 390, minWidth: 390, height: 760, name: "Điện thoại" },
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
  const [status, setStatus] = useState<"loading" | "slow" | "timed-out" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const ready = status === "ready";
  const [availableWidth, setAvailableWidth] = useState(0);
  const viewport = viewports[mode];
  const width = Math.max(viewport.minWidth, Math.min(viewport.width, Math.floor(availableWidth)));
  const { height, name } = viewport;
  const scale = Math.min(1, availableWidth / width);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function connect() {
      frameRef.current?.contentWindow?.postMessage({ type: "hef:preview:connect" }, window.location.origin);
    }

    function receiveReady(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === "hef:preview:ready") {
        window.clearInterval(connection);
        window.clearTimeout(slowNotice);
        window.clearTimeout(deadline);
        setStatus("ready");
      }
    }

    // The preview and the editor can finish loading in either order.
    const connection = window.setInterval(connect, 300);
    const slowNotice = window.setTimeout(() => setStatus("slow"), 12_000);
    const deadline = window.setTimeout(() => {
      window.clearInterval(connection);
      setStatus("timed-out");
    }, 60_000);
    window.addEventListener("message", receiveReady);
    connect();
    return () => {
      window.clearInterval(connection);
      window.clearTimeout(slowNotice);
      window.clearTimeout(deadline);
      window.removeEventListener("message", receiveReady);
    };
  }, [attempt]);

  useEffect(() => {
    if (!ready || (!sentChanges.current && Object.keys(changes).length === 0)) return;
    const timeout = window.setTimeout(() => {
      frameRef.current?.contentWindow?.postMessage({ type: "hef:preview:update", changes }, window.location.origin);
      sentChanges.current = true;
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [changes, ready]);

  return (
    <div ref={containerRef} aria-busy={!ready && status !== "timed-out"} className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/30">
      <div className="relative shrink-0 overflow-hidden bg-background" style={{
        width: width * scale,
        height: height * scale,
        maxHeight: "max(14rem, calc(100dvh - var(--cms-preview-reserved)))",
      }}>
        <iframe
          key={attempt}
          ref={frameRef}
          src={src}
          title={`Xem trước trên ${name.toLowerCase()}`}
          sandbox="allow-scripts allow-same-origin"
          className="absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height: scale ? `calc(100% / ${scale})` : height, transform: `scale(${scale})` }}
        />
      </div>
      {!ready && (
        <div className="absolute inset-0 grid place-items-center bg-background p-4">
          <div className="flex flex-col items-center gap-3 text-center">
            {status === "timed-out" ? (
              <p role="alert" className="text-sm text-destructive">Chưa tải được bản xem trước.</p>
            ) : (
              <LoadingStatus label={status === "slow" ? "Bản xem trước đang tải lâu hơn bình thường…" : "Đang mở bản xem trước…"} />
            )}
            {status !== "loading" && (
              <Button type="button" size="sm" variant="outline" onClick={() => {
                sentChanges.current = false;
                setStatus("loading");
                setAttempt((current) => current + 1);
              }}>
                <RotateCw aria-hidden />
                Tải lại xem trước
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function SectionDashboardPreview({ pageId, sectionId, changes, publicUrl, isVisible, expanded, onExpandedChange }: PreviewProps) {
  const [mode, setMode] = useState<ViewMode>("desktop");
  const [fullPage, setFullPage] = useState(false);
  const src = `/admin-preview/${encodeURIComponent(pageId)}/${encodeURIComponent(sectionId)}${fullPage ? "?scope=page" : ""}`;
  const scopeButton = (
    <Button type="button" size="sm" variant={fullPage ? "secondary" : "outline"} aria-pressed={fullPage} onClick={() => setFullPage(!fullPage)}>
      Toàn trang
    </Button>
  );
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
      <div className="rounded-xl border border-border bg-card [--cms-preview-reserved:calc(11rem_+_var(--editor-toolbar-height,4rem))]">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-border bg-card px-4 py-3">
          <h2 className="text-sm font-semibold text-primary">Xem trước nội dung</h2>
          <div className="flex items-center gap-1">
            {scopeButton}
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
          {!fullPage && !isVisible && <p className="text-xs text-muted-foreground">Phần này đang ẩn trên website.</p>}
          {!expanded && <PreviewViewport key={src} src={src} mode={mode} changes={changes} />}
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
        <Dialog.Popup className="hef-admin-scope fixed [--cms-preview-reserved:7rem] inset-x-3 top-4 z-50 mx-auto max-h-[calc(100dvh-2rem)] max-w-6xl overflow-auto rounded-xl border border-border bg-card p-3 shadow-xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Dialog.Title className="font-semibold text-primary">Xem trước nội dung</Dialog.Title>
            <div className="flex gap-1">
              {scopeButton}
            {modeButtons}
              <Dialog.Close className={buttonVariants({ size: "icon", variant: "ghost" })} aria-label="Đóng xem trước">
                <X aria-hidden />
              </Dialog.Close>
            </div>
          </div>
          {expanded && <PreviewViewport key={src} src={src} mode={mode} changes={changes} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
