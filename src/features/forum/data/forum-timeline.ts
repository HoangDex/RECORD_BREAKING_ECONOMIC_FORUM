import type { ForumSession } from "../types/forum-edition.types";

export const defaultTimelineSubtitle = "Chương trình theo ngày và giờ của từng phiên diễn đàn.";
const previousDefaultSubtitle = "Lịch trình toàn khóa diễn ra trong 03 ngày làm việc";

export function timelineSubtitle(subtitle?: string) {
  return !subtitle || subtitle === previousDefaultSubtitle ? defaultTimelineSubtitle : subtitle;
}

export function timelineDate(value: string): string {
  const text = value.trim().replace(/^Ngày\s+/i, "");
  const iso = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(text);
  const local = /^([0-9]{1,2})\/([0-9]{1,2})\/([0-9]{4})$/.exec(text);
  if (!iso && !local) return "";
  const [year, month, day] = iso ? iso.slice(1) : [local![3], local![2], local![1]];
  const candidate = [year, month.padStart(2, "0"), day.padStart(2, "0")].join("-");
  const date = new Date(candidate + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === candidate ? candidate : "";
}

export function formatTimelineDay(date: string) {
  return date.split("-").reverse().join("/");
}

export function timelineClock(range: string): { start: string; end: string } {
  const clock = "(\\d{1,2})(?:[:hH](\\d{2})|[hH])";
  const match = new RegExp("^\\s*" + clock + "(?:\\s*[-–—]\\s*" + clock + ")?").exec(range);
  const normalize = (hour: string | undefined, minute = "00") =>
    hour && Number(hour) < 24 && Number(minute) < 60 ? hour.padStart(2, "0") + ":" + minute : "";
  return match ? { start: normalize(match[1], match[2]), end: normalize(match[3], match[4]) } : { start: "", end: "" };
}

type ScheduledItem = Pick<ForumSession, "id" | "date" | "timeRange">;

export function groupTimelineSessions<T extends ScheduledItem>(sessions: T[], selected?: readonly string[]) {
  const ids = selected === undefined ? undefined : new Set(selected);
  const sorted = sessions.filter(({ id }) => !ids || ids.has(id))
    .map((session) => ({ session, day: timelineDate(session.date), start: timelineClock(session.timeRange).start }));
  sorted.sort((a, b) =>
    (a.day || "9999").localeCompare(b.day || "9999") ||
    (a.start || "99:99").localeCompare(b.start || "99:99")
  );
  const grouped = new Map<string, T[]>();
  for (const { session, day } of sorted) {
    const group = grouped.get(day);
    if (group) group.push(session);
    else grouped.set(day, [session]);
  }
  return Array.from(grouped, ([date, sessions]) => ({ date, sessions }));
}

export type ForumTimelineOption = Pick<ForumSession, "id" | "title" | "date" | "timeRange" | "room"> & {
  source: "catalog" | "page";
  revision: string;
};

export type ForumTimelineOptions = {
  year: number;
  sessions: ForumTimelineOption[];
};
