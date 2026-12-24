import { z } from "zod";

const vietnamDateTime = z.union([z.literal(""), z.iso.datetime({ local: true }).regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)]);

export const forumEventDetailsSchema = z.object({
  startsAt: vietnamDateTime,
  endsAt: vietnamDateTime,
  venue: z.string().trim().max(250),
  address: z.string().trim().max(350),
  locality: z.string().trim().max(120),
  organizer: z.string().trim().max(250).optional(),
  title: z.string().trim().max(250).optional(),
  theme: z.string().trim().max(400).optional(),
  confirmed: z.boolean().optional(),
  notice: z.string().trim().max(500).optional(),
  noticeVisible: z.boolean().optional(),
  organizerUrl: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
}).refine(({ startsAt, endsAt }) => !endsAt || (startsAt && endsAt >= startsAt), {
  path: ["endsAt"],
  message: "Giờ kết thúc phải từ giờ bắt đầu trở đi.",
});

export const defaultForumYear = 2026;
export const forumYearSchema = z.number().int().min(2000).max(2100);
export const forumCalendarsSchema = z.record(z.string().regex(/^(?:20\d{2}|2100)$/), forumEventDetailsSchema);
export const emptyForumCalendar: ForumEventDetails = {
  startsAt: "", endsAt: "", venue: "", address: "", locality: "", organizerUrl: "",
};

export function forumCalendarYears(calendars?: z.infer<typeof forumCalendarsSchema>) {
  return [...new Set([defaultForumYear, ...Object.keys(calendars ?? {}).map(Number)])].sort((a, b) => b - a);
}

export function resolveActiveForumYear(
  year?: number | null,
  calendars?: z.infer<typeof forumCalendarsSchema>,
) {
  return year != null && forumCalendarYears(calendars).includes(year) ? year : defaultForumYear;
}

export type ForumEventDetails = z.infer<typeof forumEventDetailsSchema>;

export function getForumDates(details: ForumEventDetails) {
  const startDateIso = details.startsAt ? `${details.startsAt}:00+07:00` : "";
  const endDateIso = details.endsAt ? `${details.endsAt}:00+07:00` : "";
  const formatter = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });
  const datesText = startDateIso ? [startDateIso, endDateIso].filter(Boolean).map((date) => formatter.format(new Date(date))).join(" – ") : "";
  return { startDateIso, endDateIso, datesText };
}
