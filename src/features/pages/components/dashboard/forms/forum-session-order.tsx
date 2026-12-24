"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { assignUnscheduledForumSessionAction } from "@/features/forum/actions/forum-session.actions";
import { getOrderedForumSessions } from "@/features/forum/data/forum-program";
import type { ForumSessionRecord } from "@/features/forum/types/forum-session.types";
import { homeSessionLimit } from "@/features/home/data/home-event-agenda";
import { cn } from "@/lib/utils";
import type { UniversalSectionProps } from "../../../types/page.types";

interface Props {
  section: UniversalSectionProps;
  year: number;
  sessions: ForumSessionRecord[];
  homeSessionIds?: string[];
  onChange: (key: string, value: unknown) => void;
  onAssigned: (id: string) => void;
}

export function ForumSessionOrder({ section, year, sessions, homeSessionIds, onChange, onAssigned }: Props) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [assignmentError, setAssignmentError] = useState("");
  const feedback = useOperationFeedback();
  const unassigned = sessions.filter(({ editionYear }) => editionYear == null);
  const otherYears = sessions.filter(({ editionYear }) => editionYear != null && editionYear !== year);
  const items = getOrderedForumSessions(section, sessions, year);
  const legacyCount = items.length - (sessions.length - unassigned.length - otherYears.length);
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

  async function assign(id: string) {
    if (assigning) return;
    setAssigning(id);
    setAssignmentError("");
    const operation = feedback?.begin("Đang gắn phiên vào kỳ " + year + "…");
    try {
      const result = await assignUnscheduledForumSessionAction(id, year);
      if (!result.success) throw new Error(result.error);
      onAssigned(id);
      operation?.success("Đã gắn phiên vào kỳ " + year);
    } catch (error) {
      setAssignmentError(error instanceof Error ? error.message : "Chưa gắn được phiên. Hãy thử lại.");
      operation?.error("Gắn phiên thất bại");
    } finally {
      setAssigning(null);
    }
  }

  return (
    <div className="space-y-3">
      <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground" aria-live="polite">
        <span><strong className="text-foreground">{sessions.length}</strong> phiên trong Danh mục</span>
        <span><strong className="text-foreground">{visible.length}/{items.length}</strong> phiên được chọn hiển thị ở kỳ {year}</span>
        {unassigned.length > 0 && <a href="#forum-unassigned-sessions" className="text-primary underline underline-offset-2">
          {unassigned.length} phiên chưa gắn kỳ
        </a>}
      </p>
      {legacyCount > 0 && <p className="text-xs text-muted-foreground">Kỳ này có thêm {legacyCount} phiên lưu trong nội dung trang cũ.</p>}
      {!items.length && <p className="text-sm text-muted-foreground">Kỳ {year} chưa có phiên. Bạn có thể chọn phiên chưa gắn bên dưới.</p>}
      <p className="text-sm text-muted-foreground">
        Kéo thả hoặc chọn số để đổi vị trí. Bỏ dấu tích để ẩn phiên. Các phiên đánh dấu Trang chủ được chọn ở mục Chương trình diễn đàn.
      </p>
      <ol className="space-y-2" aria-label="Thứ tự phiên">
        {items.map((item) => {
          const { session, hidden } = item;
          const { id, title } = session;
          const index = positions.get(id) ?? -1;
          const featured = !hidden && (homeSessionIds?.includes(id) ?? index < homeSessionLimit);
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

      {unassigned.length > 0 && (
        <section id="forum-unassigned-sessions" className="scroll-mt-28 space-y-2 border-t border-border pt-3">
          <h4 className="text-sm font-semibold text-primary">Phiên chưa gắn kỳ</h4>
          <p className="text-xs text-muted-foreground">Các phiên này vẫn nằm trong Danh mục. Gắn vào kỳ {year} để đưa vào danh sách sắp xếp.</p>
          <ul aria-label="Phiên chưa gắn kỳ" className="space-y-2">
            {unassigned.map(({ id, title }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-2 text-sm">
                <span className="min-w-0 flex-1 wrap-anywhere">{title}</span>
                <Button type="button" variant="outline" size="sm" loading={assigning === id}
                  disabled={assigning !== null} onClick={() => void assign(id)}>
                  Gắn vào kỳ {year}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {assignmentError && <p role="alert" className="text-sm text-destructive">{assignmentError}</p>}
      {otherYears.length > 0 && (
        <details className="rounded-lg border border-border bg-card p-3 text-sm">
          <summary className="cursor-pointer font-medium">{otherYears.length} phiên thuộc kỳ khác</summary>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            {otherYears.map(({ id, title, editionYear }) => <li key={id}><strong>{editionYear}</strong> · {title}</li>)}
          </ul>
        </details>
      )}
    </div>
  );
}
