"use client";

import type { ComponentProps } from "react";
import Link, { useLinkStatus } from "next/link";
import { NavigationPending, useShowNavigationLoading } from "./navigation-loading";

function LinkPending() {
  const { pending } = useLinkStatus();
  return <NavigationPending pending={pending} />;
}

export default function AppLink({ children, onNavigate, ...props }: ComponentProps<typeof Link>) {
  const show = useShowNavigationLoading();

  return (
    <Link
      {...props}
      onNavigate={(event) => {
        let prevented = false;
        onNavigate?.({
          preventDefault() {
            prevented = true;
            event.preventDefault();
          },
        });
        if (prevented || !show) return;

        const current = window.location;
        const href = props.as ?? props.href;
        const target = typeof href === "string" ? new URL(href, current.href) : null;
        if (!target || target.pathname !== current.pathname || target.search !== current.search) show();
      }}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
