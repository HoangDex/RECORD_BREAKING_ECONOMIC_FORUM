"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Maximize, X } from "lucide-react";
import { UiText, useLanguage } from "@/features/i18n/client";

const videoLabel = "Video giới thiệu";
const openLabel = "Xem video toàn màn hình";
const closeLabel = "Đóng video";

export function IntroVideo({ src, poster }: { src: string; poster?: string }) {
  const language = useLanguage();
  const title = language?.t(videoLabel) ?? videoLabel;
  const previewRef = useRef<HTMLVideoElement>(null);
  const viewerRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const resumePreview = useRef(false);
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      (entries) => {
        if (reducedMotion.matches || !entries.some((entry) => entry.intersectionRatio >= 0.4)) return;
        observer.disconnect();
        if (!dialogRef.current?.open) void preview.play().catch(() => {});
      },
      { threshold: 0.4 }
    );
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!watching) return;

    const stage = stageRef.current;
    const dialog = dialogRef.current;
    const viewer = viewerRef.current;
    let enteredFullscreen = document.fullscreenElement === stage;
    function onFullscreenChange() {
      if (document.fullscreenElement === stage) enteredFullscreen = true;
      else if (enteredFullscreen && dialog?.open) dialog.close();
    }

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      viewer?.pause();
    };
  }, [watching]);

  function watchVideo() {
    const preview = previewRef.current;
    if (!preview) return;

    resumePreview.current = !preview.paused && !preview.ended;
    preview.pause();

    // Mount the player before the click's activation expires.
    flushSync(() => setWatching(true));
    const viewer = viewerRef.current;
    const dialog = dialogRef.current;
    if (!viewer || !dialog) return;

    dialog.showModal();
    void viewer.play().catch(() => {});
    if (document.fullscreenEnabled) {
      void stageRef.current?.requestFullscreen().catch(() => {});
    }
  }

  function closeVideo() {
    viewerRef.current?.pause();
    if (document.fullscreenElement === stageRef.current) {
      void document.exitFullscreen().catch(() => {});
    }
    setWatching(false);
    if (resumePreview.current) void previewRef.current?.play().catch(() => {});
  }

  return (
    <>
      <video
        ref={previewRef}
        src={src}
        poster={poster}
        aria-hidden
        className="block size-full object-contain"
        muted
        playsInline
        preload="metadata"
      />
      <button
        type="button"
        aria-haspopup="dialog"
        className="group absolute inset-0 flex cursor-pointer items-end justify-end p-3 focus-visible:outline-none sm:p-4"
        onClick={watchVideo}
      >
        <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-black/80 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors group-hover:bg-black group-focus-visible:ring-2 group-focus-visible:ring-white">
          <Maximize className="size-4 shrink-0" aria-hidden />
          <UiText>{openLabel}</UiText>
        </span>
      </button>
      {watching && (
        <dialog
          ref={dialogRef}
          aria-label={title}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-black p-0 text-white backdrop:bg-black"
          onClose={closeVideo}
        >
          <div ref={stageRef} className="flex size-full flex-col overflow-hidden bg-black text-white">
            <div className="flex min-h-12 shrink-0 items-center justify-end px-3 pt-2 sm:px-5">
              <button
                type="button"
                aria-label={language?.t(closeLabel) ?? closeLabel}
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
                onClick={() => dialogRef.current?.close()}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <video
              ref={viewerRef}
              src={src}
              poster={poster}
              aria-label={title}
              className="min-h-0 w-full flex-1 object-contain"
              controls
              playsInline
            />
          </div>
        </dialog>
      )}
    </>
  );
}
