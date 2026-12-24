"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { useLanguage } from "@/features/i18n/client";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";

const checkInterval = 15_000;

export function PublicContentRefresh({ revision }: { revision: number | null }) {
  const router = useRouter();
  const feedback = useOperationFeedback();
  const translate = useLanguage()?.t;
  const [refreshing, startRefresh] = useTransition();
  const current = useRef(revision);
  const notice = useRef<SiteSettings["updateToast"] | null>(null);

  useEffect(() => {
    if (refreshing || !notice.current) return;
    const { title, message, enabled } = notice.current;
    notice.current = null;
    if (enabled) feedback?.notify({
      kind: "info",
      title: translate?.(title) ?? title,
      message: translate?.(message) ?? message,
    });
  }, [feedback, refreshing, translate]);

  useEffect(() => {
    if (revision != null && (current.current == null || revision > current.current)) current.current = revision;
    let disposed = false;
    let request: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      clearTimeout(timer);
      if (disposed || document.visibilityState !== "visible" || request) return;
      const controller = new AbortController();
      request = controller;
      const deadline = setTimeout(() => controller.abort(), 6000);
      try {
        const response = await fetch("/api/content-revision", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) return;
        const data: { revision: number; updateToast: SiteSettings["updateToast"] } = await response.json();
        if (disposed || controller.signal.aborted || !Number.isFinite(data.revision)) return;
        if (current.current != null && data.revision <= current.current) return;
        const changed = current.current != null;
        current.current = data.revision;
        if (changed) {
          notice.current = data.updateToast;
          startRefresh(() => router.refresh());
        }
      } catch {
        // An offline tab continues displaying its current content and tries again.
      } finally {
        clearTimeout(deadline);
        request = undefined;
        if (!disposed && document.visibilityState === "visible") {
          timer = setTimeout(check, checkInterval);
        }
      }
    }
    const resume = () => { void check(); };
    resume();
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    return () => {
      disposed = true;
      request?.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
    };
  }, [revision, router, startRefresh]);
  return null;
}
