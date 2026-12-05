"use client";

import { Layers, Layout, Settings, Sliders } from "lucide-react";
import { cn } from "@/lib/utils";

export type EditorTabType = "dashboard" | "sections" | "settings" | "preview";

interface EditorTabsNavProps {
  activeTab: EditorTabType;
  onTabChange: (tab: EditorTabType) => void;
  disabled?: boolean;
}

const tabs = [
  { id: "dashboard", label: "Nội dung", icon: Sliders },
  { id: "sections", label: "Sắp xếp khối", icon: Layers },
  { id: "settings", label: "Cài Đặt Trang & SEO", icon: Settings },
  { id: "preview", label: "Sơ đồ bố cục", icon: Layout },
] satisfies { id: EditorTabType; label: string; icon: typeof Layers }[];

export function EditorTabsNav({ activeTab, onTabChange, disabled }: EditorTabsNavProps) {
  return (
    <nav aria-label="Quản lý trang" className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1.5 sm:flex sm:flex-wrap">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-current={activeTab === id ? "page" : undefined}
          disabled={disabled}
          onClick={() => onTabChange(id)}
          className={cn(
            "flex min-h-10 items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60 sm:px-3",
            activeTab === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-primary",
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          {label}
        </button>
      ))}
    </nav>
  );
}
