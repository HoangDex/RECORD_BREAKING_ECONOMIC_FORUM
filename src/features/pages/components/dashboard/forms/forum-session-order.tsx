"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOrderedForumSessions } from "@/features/forum/data/forum-program";
import type { ForumSessionRecord } from "@/features/forum/types/forum-session.types";
import { homeSessionLimit } from "@/features/home/data/home-event-agenda";
import { cn } from "@/lib/utils";
import type { UniversalSectionProps } from "../../../types/page.types";

interface Props {
  section: UniversalSectionProps;
  year: number;
  sessions: ForumSessionRecord[];
  onChange: (key: string, value: unknown) => void;
}

export function ForumSessionOrder({ section, year, sessions, onChange }: Props) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const items = getOrderedForumSessions(section, sessions, year);
  const visible = items.filter(({ hidden }) => !hidden);
  const positions = new Map(visible.map(({ session }, i) => [session.id, i]));

  function save(next: typeof items) {
    onChange("sessionDisplayByYear", {
      ...section.sessionDisplayByYear,
      [year]: {
        order: next.map(({ session }) => session.id),
        hidden: next.filter(({ hidden }) => hidden).map(({ session }) => session.id),
      },
    });
  }

  function move(id: string, to: number) {
    const from = positions.get(id);
    if (from === undefined || from === to || !visible[to]) return;
    const next = visible.slice();
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    // Hidden sessions keep their slots until an editor shows them again.
    let cursor = 0;
    save(items.map((item) => item.hidden ? item : next[cursor++]));
  }

  function endDrag() {
    setDragging(null);
    setTarget(null);
  }

  if (!items.length) return <p className="text-sm">Kỳ {year} chưa có phiên. Hãy gắn phiên vào kỳ này trong Danh mục.</p>;

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Kéo thả hoặc chọn số để đổi vị trí. Bỏ dấu tích để ẩn phiên. Trang chủ hiển thị {homeSessionLimit} phiên đầu tiên.
      </p>
      <ol className="space-y-2" aria-label="Thứ tự phiên">
        {items.map((item) => {
          const { session, hidden } = item;
          const { id, title } = session;
          const index = positions.get(id) ?? -1;
          const featured = !hidden && index < homeSessionLimit;
          return (
            <li key={id}
              className={cn(
                "flex flex-wrap items-center gap-2 rounded-lg border p-2",
                featured ? "border-primary/30 bg-primary/5" : "bg-card",
                dragging === id && "opacity-50",
                target === id && dragging !== id && "ring-2 ring-primary",
              )}
              onDragOver={(event) => {
                if (!dragging || hidden) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                setTarget(id);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setTarget(null);
              }}
              onDrop={(event) => {
                if (!dragging || hidden) return;
                event.preventDefault();
                move(dragging, index);
                endDrag();
              }}
            >
              {!hidden && (
                <div className="flex shrink-0 items-center gap-1">
                  <span draggable title="Kéo để đổi vị trí" aria-hidden="true"
                    className="hidden cursor-grab rounded py-2 text-muted-foreground hover:bg-muted active:cursor-grabbing @sm:block"
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", id);
                      setDragging(id);
                    }}
                    onDragEnd={endDrag}
                  >
                    <GripVertical className="pointer-events-none size-5" />
                  </span>
                  <select
                    aria-label={"Vị trí của " + title}
                    value={index + 1}
                    onChange={(event) => move(id, Number(event.target.value) - 1)}
                    className="h-9 min-w-14 rounded-lg border border-input bg-card px-1 text-center text-sm font-semibold tabular-nums text-primary"
                  >
                    {visible.map((_, i) => <option key={i} value={i + 1}>{String(i + 1).padStart(2, "0")}</option>)}
                  </select>
                </div>
              )}
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" checked={!hidden} className="size-4 shrink-0 accent-primary"
                  onChange={() => save(items.map((row) => row === item ? { ...row, hidden: !hidden } : row))} />
                <span className="min-w-0 wrap-anywhere">
                  <span className="block text-xs text-muted-foreground">
                    {featured && <strong className="mr-2 text-primary">Trang chủ</strong>}
                    {hidden && <strong className="mr-2">Đang ẩn</strong>}
                    {[session.date, session.timeRange].filter(Boolean).join(" · ")}
                  </span>
                  {title}
                </span>
              </label>
              {!hidden && (
                <div className="flex gap-1">
                  <Button type="button" size="icon" variant="outline" disabled={index === 0}
                    aria-label={"Đưa lên " + title} onClick={() => move(id, index - 1)}><ArrowUp aria-hidden /></Button>
                  <Button type="button" size="icon" variant="outline" disabled={index === visible.length - 1}
                    aria-label={"Đưa xuống " + title} onClick={() => move(id, index + 1)}><ArrowDown aria-hidden /></Button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
