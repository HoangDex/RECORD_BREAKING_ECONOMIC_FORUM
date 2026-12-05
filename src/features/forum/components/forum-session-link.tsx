"use client";

import type { ReactNode } from "react";

export function forumSessionAnchor(sessionId: string) {
  return `phien-${sessionId}`;
}

export function forumSessionHref(sessionId: string) {
  return `#${encodeURIComponent(forumSessionAnchor(sessionId))}`;
}

export function forumSessionTitle(title: string) {
  return title.replace(/^Phiên\s*\d+\s*:\s*/i, "");
}

export function ForumSessionLink({
  sessionId,
  children,
  className,
  onFollow,
}: {
  sessionId: string;
  children: ReactNode;
  className?: string;
  onFollow?: () => void;
}) {
  const href = forumSessionHref(sessionId);

  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        onFollow?.();
        if (window.location.hash === href) window.dispatchEvent(new Event("hashchange"));
      }}
    >
      {children}
    </a>
  );
}
