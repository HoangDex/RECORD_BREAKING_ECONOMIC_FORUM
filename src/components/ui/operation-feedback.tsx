"use client";

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { LoadingSpinner } from "./loading";
import { cn } from "@/lib/utils";

type Notice = {
  id: string;
  kind: "pending" | "success" | "error" | "info";
  title: ReactNode;
  message?: ReactNode;
  progress?: number;
};
type Operation = {
  progress: (value: number) => void;
  success: (title: ReactNode, message?: ReactNode) => void;
  error: (title: ReactNode, message?: ReactNode) => void;
  dismiss: () => void;
};
const FeedbackContext = createContext<{
  notify: (notice: Omit<Notice, "id" | "progress">) => void;
  begin: (title: ReactNode) => Operation;
} | null>(null);

export function useOperationFeedback() {
  return useContext(FeedbackContext);
}

export function OperationFeedbackProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const prefix = useId();
  const counter = useRef(0);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const dismiss = useCallback((id: string) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setNotices((items) => items.filter((item) => item.id !== id));
  }, []);
  const add = useCallback((notice: Notice) => {
    clearTimeout(timers.current.get(notice.id));
    setNotices((items) => [...items.filter(({ id }) => id !== notice.id), notice]);
    if (notice.kind !== "pending") {
      timers.current.set(notice.id, setTimeout(() => dismiss(notice.id), notice.kind === "error" ? 8500 : 5000));
    }
  }, [dismiss]);
  const context = useMemo(() => ({
    notify(notice: Omit<Notice, "id" | "progress">) {
      add({ ...notice, id: prefix + ++counter.current });
    },
    begin(title: ReactNode) {
      const id = prefix + ++counter.current;
      let finished = false;
      add({ id, title, kind: "pending" });
      function finish(kind: "success" | "error", title: ReactNode, message?: ReactNode) {
        if (finished) return;
        finished = true;
        add({ id, kind, title, message });
      }
      return {
        progress(value: number) {
          if (!finished && Number.isFinite(value)) {
            setNotices((items) => items.map((item) => item.id === id
              ? { ...item, progress: Math.max(0, Math.min(100, Math.round(value))) }
              : item));
          }
        },
        success: (title: ReactNode, message?: ReactNode) => finish("success", title, message),
        error: (title: ReactNode, message?: ReactNode) => finish("error", title, message),
        dismiss() {
          if (finished) return;
          finished = true;
          dismiss(id);
        },
      };
    },
  }), [add, dismiss, prefix]);

  useEffect(() => {
    const active = timers.current;
    return () => active.forEach(clearTimeout);
  }, []);

  return (
    <FeedbackContext.Provider value={context}>
      {children}
      <div aria-label="Thông báo" className="pointer-events-none fixed inset-x-3 bottom-4 z-[130] flex max-h-[75dvh] flex-col items-end gap-2 overflow-y-auto sm:left-auto sm:right-5 sm:w-[23rem]">
        {notices.map(({ id, kind, title, message, progress }) => {
          const Icon = kind === "success" ? CircleCheck : kind === "error" ? CircleAlert : Info;
          return (
            <div key={id} className={cn("pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-l-4 bg-card p-3 shadow-lg", kind === "error" ? "border-destructive/65" : "border-primary/30 border-l-primary")}>
              {kind === "pending" ? <LoadingSpinner className="mt-0.5 text-primary" /> : <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", kind === "error" ? "text-destructive" : "text-primary")} />}
              <div className="min-w-0 flex-1 space-y-1">
                <div role={kind === "error" ? "alert" : "status"}>
                  <div className="text-sm font-semibold text-foreground">{title}</div>
                  {message && <div className="text-sm text-muted-foreground">{message}</div>}
                </div>
                {kind === "pending" && (
                  <div className="flex items-center gap-2">
                    <progress aria-label="Tiến trình thực hiện" value={progress} max={100} className="h-1.5 w-full accent-primary" />
                    {progress !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{progress}%</span>}
                  </div>
                )}
              </div>
              {kind !== "pending" && <button type="button" aria-label="Đóng thông báo"
                onClick={() => dismiss(id)} className="cursor-pointer rounded-md p-1 text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                <X className="size-4" aria-hidden />
              </button>}
            </div>
          );
        })}
      </div>
    </FeedbackContext.Provider>
  );
}
