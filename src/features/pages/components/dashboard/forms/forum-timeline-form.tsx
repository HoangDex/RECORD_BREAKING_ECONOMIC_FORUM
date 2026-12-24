"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { saveForumSessionScheduleAction } from "@/features/forum/actions/forum-session.actions";
import { forumSessionTitle } from "@/features/forum/components/forum-session-link";
import {
  formatTimelineDay, groupTimelineSessions, timelineClock, timelineDate,
  type ForumTimelineOption, type ForumTimelineOptions,
} from "@/features/forum/data/forum-timeline";
import type { UniversalSectionProps } from "../../../types/page.types";

type Schedule = { date: string; start: string; end: string };

function ScheduleFields({ session, pending, onSave, onClose }: {
  session: ForumTimelineOption;
  pending: boolean;
  onSave: (schedule: Schedule) => void;
  onClose: () => void;
}) {
  const [schedule, setSchedule] = useState<Schedule>(() => ({ date: timelineDate(session.date), ...timelineClock(session.timeRange) }));
  const invalidEnd = Boolean(schedule.end && schedule.end <= schedule.start);
  return (
    <fieldset disabled={pending} className="space-y-2 rounded-md border border-border bg-background p-2.5">
      <legend className="sr-only">Ngày giờ của {session.title}</legend>
      <div className="grid gap-2 @md:grid-cols-3">
        <label className="grid gap-1 text-xs font-medium">Ngày diễn ra
          <Input type="date" value={schedule.date} onChange={(event) => setSchedule({ ...schedule, date: event.target.value })} />
        </label>
        <label className="grid gap-1 text-xs font-medium">Giờ bắt đầu
          <Input type="time" value={schedule.start} onChange={(event) => setSchedule({ ...schedule, start: event.target.value })} />
        </label>
        <label className="grid gap-1 text-xs font-medium">Giờ kết thúc
          <Input type="time" value={schedule.end} onChange={(event) => setSchedule({ ...schedule, end: event.target.value })} />
        </label>
      </div>
      {invalidEnd && <p className="text-xs text-destructive">Giờ kết thúc phải sau giờ bắt đầu.</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" loading={pending} disabled={!schedule.date || !schedule.start || invalidEnd}
          onClick={() => onSave(schedule)}>Lưu ngày giờ</Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>Đóng</Button>
      </div>
    </fieldset>
  );
}

export function ForumTimelineForm({ section, onChange, onPreviewRefresh }: {
  section: UniversalSectionProps;
  onChange: (key: string, value: unknown) => void;
  onPreviewRefresh?: () => void;
}) {
  const [options, setOptions] = useState<ForumTimelineOptions | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const feedback = useOperationFeedback();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog?include=forum-timeline", { signal: controller.signal, cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Chưa tải được các phiên.");
        return response.json();
      })
      .then(({ data }) => {
        if (!data || !Array.isArray(data.sessions)) throw new Error("Chưa tải được các phiên.");
        setOptions(data);
        setError("");
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Chưa tải được các phiên. Hãy thử tải lại.");
      });
    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setError("");
    setOptions(null);
    setAttempt((value) => value + 1);
  }

  async function saveSchedule(session: ForumTimelineOption, schedule: Schedule) {
    if (saving || !options) return;
    setSaving(true);
    setError("");
    const operation = feedback?.begin("Đang lưu ngày giờ của phiên…");
    try {
      const result = await saveForumSessionScheduleAction({
        ...schedule, id: session.id, year: options.year, source: session.source, revision: session.revision,
      });
      if (!result.success) throw new Error(result.error ?? "Chưa lưu được ngày giờ.");
      operation?.success("Đã cập nhật ngày giờ của phiên");
      setEditing(null);
      reload();
      onPreviewRefresh?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Chưa lưu được ngày giờ.");
      operation?.error("Lưu ngày giờ thất bại");
    } finally {
      setSaving(false);
    }
  }

  const year = options?.year;
  const selections = section.timelineSessionIdsByYear ?? {};
  const savedIds = year === undefined ? undefined : selections[year];
  const selected = new Set(savedIds ?? options?.sessions.map(({ id }) => id));
  const groups = groupTimelineSessions(options?.sessions ?? []);
  const selectedCount = options?.sessions.filter(({ id }) => selected.has(id)).length ?? 0;
  function setSelection(ids: string[] | undefined) {
    if (year === undefined) return;
    const next = { ...selections };
    if (ids === undefined) delete next[year];
    else next[year] = ids;
    onChange("timelineSessionIdsByYear", next);
  }

  function toggle(ids: string[], enabled: boolean) {
    const next = new Set(selected);
    for (const id of ids) {
      if (enabled) next.add(id);
      else next.delete(id);
    }
    setSelection([...next]);
  }

  return (
    <div className="space-y-4">
      <label className="grid gap-1 text-xs font-semibold">
        Dòng chữ nhỏ
        <Input value={section.badge ?? ""} onChange={(event) => onChange("badge", event.target.value)} />
      </label>
      <div className="space-y-1">
        <h3 className="text-sm font-bold text-primary">
          Chọn phiên hiển thị trong lịch trình{year ? ` kỳ ${year}` : ""}
        </h3>
        <p className="text-xs text-muted-foreground">
          Tích chọn từng phiên hoặc cả ngày, rồi bấm Lưu thay đổi. Nút Lưu ngày giờ cập nhật ngay thời gian của phiên trên website.
        </p>
      </div>
      {error && <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-destructive">
        {error} <Button type="button" size="sm" variant="outline" onClick={reload}>Tải lại danh sách</Button>
      </div>}
      {!options && !error && <LoadingStatus label="Đang tải các phiên…" />}
      {options && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="mr-auto text-muted-foreground">{selectedCount}/{options.sessions.length} phiên được chọn</span>
          <Button type="button" size="sm" variant="outline" disabled={saving || savedIds === undefined}
            onClick={() => setSelection(undefined)}>Tự lấy tất cả</Button>
          <Button type="button" size="sm" variant="outline" disabled={saving || selectedCount === 0}
            onClick={() => setSelection([])}>Bỏ chọn hết</Button>
        </div>
      )}
      {options?.sessions.length === 0 && <p className="text-sm text-muted-foreground">Kỳ này chưa có phiên được chọn hiển thị.</p>}
      {groups.map(({ date, sessions }) => {
        const day = date ? formatTimelineDay(date) : "Chưa xác định ngày";
        const allChecked = sessions.every(({ id }) => selected.has(id));
        return (
          <section key={date} className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold text-primary">
              <input type="checkbox" checked={allChecked} disabled={saving} aria-label={`Chọn cả ngày ${day}`}
                onChange={(event) => toggle(sessions.map(({ id }) => id), event.target.checked)} className="size-4 accent-primary" />
              <CalendarDays className="size-4" aria-hidden />
              {day}
            </label>
            <ul className="space-y-2">
              {sessions.map((session) => (
                <li key={session.id} className="space-y-2 rounded-md border border-border bg-card p-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex min-w-0 flex-1 items-start gap-2 text-sm">
                      <input type="checkbox" checked={selected.has(session.id)} disabled={saving}
                        onChange={(event) => toggle([session.id], event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-primary" />
                      <span className="min-w-0 space-y-0.5">
                        <span className="block font-semibold">{forumSessionTitle(session.title)}</span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3" aria-hidden />
                          {[session.timeRange || "Chưa có giờ", session.room].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </label>
                    <Button type="button" size="sm" variant="outline" disabled={saving} aria-expanded={editing === session.id}
                      onClick={() => setEditing(editing === session.id ? null : session.id)}>Chỉnh ngày giờ</Button>
                  </div>
                  {editing === session.id && <ScheduleFields key={session.revision} session={session} pending={saving}
                    onSave={(schedule) => void saveSchedule(session, schedule)} onClose={() => setEditing(null)} />}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
