import { ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import { PersonName, TranslatedText, UiText } from "@/features/i18n/client";
import { formatTimelineDay, groupTimelineSessions, timelineSubtitle } from "../data/forum-timeline";
import type { ForumSession } from "../types/forum-edition.types";
import { ForumSessionLink, forumSessionTitle } from "./forum-session-link";

export function ForumTimelineSection({ sessions, year, content, linkToSessions }: {
  sessions: ForumSession[];
  year: number;
  content?: UniversalSectionProps;
  linkToSessions: boolean;
}) {
  const days = groupTimelineSessions(sessions, content?.timelineSessionIdsByYear?.[year]);

  return (
    <section id="timeline" className="scroll-mt-28 border-y border-brand-divider bg-brand-soft py-12 sm:py-16">
      <div className="container mx-auto @container max-w-6xl space-y-7 px-4 sm:px-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-primary-text">
            <CalendarDays className="size-3.5" aria-hidden />
            <TranslatedText>{content?.badge ?? "Lịch trình toàn khóa"}</TranslatedText>
          </span>
          <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-4xl">
            <TranslatedText>{content?.title || "Lịch Trình Chi Tiết"}</TranslatedText>
          </h2>
          <p className="max-w-2xl text-sm text-brand-subtle-text">
            <TranslatedText>{timelineSubtitle(content?.subtitle)}</TranslatedText>
          </p>
        </div>

        {days.length === 0 ? (
          <p className="rounded-lg border border-brand-divider bg-card p-4 text-sm text-muted-foreground">
            <UiText>Lịch trình kỳ này đang được cập nhật.</UiText>
          </p>
        ) : (
          <div className="grid items-start gap-5 @3xl:grid-cols-2">
            {days.map(({ date, sessions: entries }) => (
              <div key={date || "undated"} data-timeline-day={date || "undated"} className="@container/day min-w-0 overflow-hidden rounded-xl border border-brand-divider bg-card only:col-span-full">
                <h3 className="flex items-center gap-2 border-b border-brand-divider bg-primary/5 px-4 py-3 text-sm font-bold text-brand-primary-text sm:px-5 sm:text-base">
                  <CalendarDays className="size-4" aria-hidden />
                  {date ? <time dateTime={date}>{formatTimelineDay(date)}</time> : <UiText>Chưa xác định ngày</UiText>}
                </h3>
                <ol className="space-y-3 p-3 sm:space-y-4 sm:p-5">
                  {entries.map((session) => {
                    const title = <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>;
                    return (
                      <li key={session.id} data-timeline-session={session.id} className="relative pl-6 before:absolute before:inset-y-0 before:left-1.5 before:w-px before:bg-brand-divider">
                        <span aria-hidden className="absolute left-0 top-4 grid size-3.5 place-items-center rounded-full border-2 border-primary bg-card" />
                        <div className="grid gap-x-5 gap-y-1 rounded-lg border border-brand-divider p-3 @xl/day:grid-cols-[9rem_minmax(0,1fr)]">
                          <div className="flex items-start gap-1.5 text-sm font-semibold tabular-nums text-brand-primary-text">
                            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                            {session.timeRange || <UiText>Chưa có giờ</UiText>}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h4 className="wrap-anywhere text-sm font-bold leading-snug sm:text-base">
                              {linkToSessions ? (
                                <ForumSessionLink sessionId={session.id} className="inline-flex items-start gap-1.5 text-brand-primary-text hover:underline">
                                  <span>{title}</span>
                                  <ArrowUpRight className="mt-0.5 size-4 shrink-0" aria-hidden />
                                </ForumSessionLink>
                              ) : title}
                            </h4>
                            {session.room && <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <MapPin className="size-3.5 shrink-0" aria-hidden />
                              <TranslatedText>{session.room}</TranslatedText>
                            </p>}
                            {session.speakers.length > 0 && <p className="text-xs leading-relaxed text-muted-foreground">
                              {session.speakers.slice(0, 3).map(({ id, name }, index) => (
                                <span key={id}>{index > 0 && " · "}<PersonName>{name}</PersonName></span>
                              ))}
                              {session.speakers.length > 3 && ` · +${session.speakers.length - 3}`}
                            </p>}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
