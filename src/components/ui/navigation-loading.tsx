"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "./loading";

type NavigationLoading = {
  show: () => void;
  track: () => () => void;
};

const NavigationLoadingContext = createContext<NavigationLoading | null>(null);
const minimumDisplayTime = 240;

export function NavigationLoadingProvider({ children }: { children: ReactNode }) {
  const [showing, setShowing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const show = useCallback(() => {
    clearTimeout(timer.current);
    setShowing(true);
    timer.current = setTimeout(() => setShowing(false), minimumDisplayTime);
  }, []);

  const track = useCallback(() => {
    let finished = false;
    setPendingCount((count) => count + 1);
    return () => {
      if (finished) return;
      finished = true;
      setPendingCount((count) => Math.max(0, count - 1));
    };
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);
  const loading = useMemo(() => ({ show, track }), [show, track]);
  const visible = showing || pendingCount > 0;

  return (
    <NavigationLoadingContext.Provider value={loading}>
      {children}
      {visible && (
        <div
          data-navigation-pending
          className="fixed inset-0 z-[120] grid touch-none place-items-center overscroll-contain bg-background/65 p-4 backdrop-blur-sm"
        >
          <div role="status" className="w-full max-w-64 rounded-2xl border border-brand-divider bg-card px-5 py-4 shadow-xl">
            <div className="flex items-center gap-3 text-sm font-semibold text-brand-primary-text">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10">
                <LoadingSpinner className="size-6" />
              </span>
              <span>{document.documentElement.lang === "en" ? "Loading…" : "Đang tải…"}</span>
            </div>
            <div aria-hidden className="mt-4 h-1 overflow-hidden rounded-full bg-primary/10">
              <div className="h-full w-2/3 rounded-full bg-primary motion-safe:animate-pulse" />
            </div>
          </div>
        </div>
      )}
    </NavigationLoadingContext.Provider>
  );
}

export function useShowNavigationLoading() {
  return useContext(NavigationLoadingContext)?.show;
}

function useNavigationPending(pending: boolean) {
  const loading = useContext(NavigationLoadingContext);
  useEffect(() => {
    if (pending && loading) return loading.track();
  }, [loading, pending]);
}

export function NavigationPending({ pending = true }: { pending?: boolean }) {
  useNavigationPending(pending);
  return null;
}

export function useReplaceWithLoading() {
  const router = useRouter();
  const show = useShowNavigationLoading();
  const [pending, startTransition] = useTransition();
  useNavigationPending(pending);

  return (href: string) => {
    show?.();
    startTransition(() => router.replace(href));
  };
}
