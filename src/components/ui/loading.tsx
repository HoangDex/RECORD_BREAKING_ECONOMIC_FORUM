import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({ className }: { className?: string }) {
  return <LoaderCircle data-loading-spinner aria-hidden="true" className={cn("size-4 shrink-0 motion-safe:animate-spin", className)} />;
}

export function LoadingStatus({ label, className }: { label: ReactNode; className?: string }) {
  return (
    <div role="status" className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <LoadingSpinner />
      <span>{label}</span>
    </div>
  );
}
