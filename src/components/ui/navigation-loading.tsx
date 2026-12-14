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
    setPendingCount((count) => count + 1);
    return () => setPendingCount((count) => count - 1);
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
          className="fixed inset-0 z-[120] grid touch-none place-items-center overscroll-contain bg-foreground/30 p-4 backdrop-blur-[2px]"
        >
          <div role="status" className="flex min-w-44 flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-5 text-center text-sm font-semibold text-brand-primary-text shadow-xl">
            <LoadingSpinner className="size-9" />
            <span>{document.documentElement.lang === "en" ? "Loading…" : "Đang tải…"}</span>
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
