"use client";

import type { ComponentProps } from "react";
import { createPortal } from "react-dom";
import Link, { useLinkStatus } from "next/link";
import { UiText } from "@/features/i18n/components/translated-text";
import { LoadingStatus } from "./loading";

function NavigationStatus() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return createPortal(
    <div data-navigation-pending className="pointer-events-none fixed inset-x-0 top-0 z-[100]">
      <div aria-hidden="true" className="h-0.5 overflow-hidden bg-primary/15">
        <div className="h-full w-1/3 bg-primary motion-safe:animate-[navigation-progress_1.25s_ease-in-out_infinite]" />
      </div>
      <LoadingStatus label={<UiText>Đang mở trang…</UiText>} className="absolute right-3 top-3 rounded-md border border-border bg-card px-3 py-2 text-primary shadow-sm sm:right-5" />
    </div>,
    document.body,
  );
}

export default function AppLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <NavigationStatus />
    </Link>
  );
}
