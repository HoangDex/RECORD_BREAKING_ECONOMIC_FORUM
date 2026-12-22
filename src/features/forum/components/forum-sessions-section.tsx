"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "@/components/ui/app-link";
import { homeSessionLimit } from "@/features/home/data/home-event-agenda";
import { HefIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { UiText, TranslatedText, PersonName } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { ForumSession } from "../types/forum-edition.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import { forumSessionAnchor, forumSessionHref, forumSessionTitle } from "./forum-session-link";

export function ForumSessionsSection({ sessions, content }: { sessions: ForumSession[]; content?: UniversalSectionProps }) {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(
    sessions[0]?.id ?? null
  );

  useEffect(() => {
    const revealSession = () => {
      const session = sessions.find(({ id }) => forumSessionHref(id) === window.location.hash);
      if (!session) return;

      flushSync(() => setExpandedSessionId(session.id));
      const target = document.getElementById(forumSessionAnchor(session.id));
      target?.querySelector("button")?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    };

    const frame = window.requestAnimationFrame(revealSession);
    window.addEventListener("hashchange", revealSession);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", revealSession);
    };
  }, [sessions]);

  return (
    <section id="cac-phien" className="scroll-mt-28 py-12 sm:py-16">
      <div className="container mx-auto max-w-6xl space-y-8 px-4 sm:px-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-hef-jade/10 px-3 py-1 text-xs font-semibold tracking-wider text-brand-primary-text uppercase">
            <HefIcon name="Sparkles" size="xs" variant="gold" aria-hidden="true" />
            <TranslatedText>{content?.badge ?? "Chương Trình Trọng Tâm"}</TranslatedText>
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            <TranslatedText>{(content?.title ?? "00 Phiên Nghị Sự Chuyên Đề").replace(/^\d+(?=\s+phiên\b)/i, String(sessions.length).padStart(2, "0"))}</TranslatedText>
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-brand-subtle-text">
            <TranslatedText>
              {content?.subtitle ?? "Chương trình nghị sự đa chủ thể: từ định hướng chiến lược quốc gia, kinh nghiệm thực tiễn đến thảo luận mở và tổng kết các cam kết hành động bền vững."}
            </TranslatedText>
          </p>
        </div>

        <div className="space-y-4">
          {sessions.map((session) => {
            const isExpanded = expandedSessionId === session.id;
            const hasSpeakers = session.speakers.length > 0;
            const anchor = forumSessionAnchor(session.id);
            const number = String(session.order).padStart(2, "0");

            return (
              <article
                key={session.id}
                id={anchor}
                className={cn(
                  "scroll-mt-28 overflow-hidden rounded-2xl border bg-card shadow-2xs",
                  isExpanded ? "border-hef-gold ring-1 ring-hef-gold/30" : "border-brand-divider"
                )}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`${anchor}-details`}
                    onClick={() => setExpandedSessionId(isExpanded ? null : session.id)}
                    className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hef-jade sm:p-5"
                  >
                    <span className="flex min-w-0 items-start gap-3 sm:items-center">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-hef-jade font-serif text-sm font-bold text-brand-accent-light">
                        {number}
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-brand-subtle-text">
                          {session.date && (
                            <span className="inline-flex items-center gap-1">
                              <HefIcon name="Calendar" size="xs" variant="gold" aria-hidden="true" />
                              {session.date}
                            </span>
                          )}
                          {session.timeRange && <span className="inline-flex items-center gap-1">
                            <HefIcon name="Clock" size="xs" variant="gold" aria-hidden="true" />
                            {session.timeRange}
                          </span>}
                          {session.room && <span className="hidden items-center gap-1 sm:inline-flex">
                            <HefIcon name="MapPin" size="xs" variant="gold" aria-hidden="true" />
                            <TranslatedText>{session.room}</TranslatedText>
                          </span>}
                          {!hasSpeakers && !isExpanded && (
                            <span className="rounded-full bg-hef-ivory px-2 py-0.5">
                              <UiText>Chưa có diễn giả</UiText>
                            </span>
                          )}
                        </span>
                        <span className="block font-serif text-base leading-snug font-bold text-foreground sm:text-xl">
                          <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>
                        </span>
                      </span>
                    </span>
                    <span className="ml-auto flex items-center gap-2 text-xs font-semibold text-brand-primary-text">
                      <UiText>{isExpanded ? "Thu gọn chi tiết" : "Xem chi tiết phiên"}</UiText>
                      <span
                        className={cn("rounded-full bg-background p-1", isExpanded && "rotate-180")}
                      >
                        <HefIcon name="ChevronDown" size="xs" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </h3>

                <div
                  id={`${anchor}-details`}
                  hidden={!isExpanded}
                  className="space-y-4 border-t border-brand-divider/60 bg-brand-soft/40 p-4 sm:p-5"
                >
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold tracking-wider text-brand-caption uppercase">
                      <UiText>Mục Tiêu & Định Hướng Nội Dung</UiText>
                    </h4>
                    <p className="text-sm leading-relaxed text-foreground">
                      <TranslatedText>{session.description || session.subTitle}</TranslatedText>
                    </p>
                  </div>

                  <div className="space-y-2 border-t border-brand-divider/50 pt-3">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-brand-caption uppercase">
                      <HefIcon name="Users" size="xs" variant="gold" aria-hidden="true" />
                      <UiText>Diễn Giả Tham Luận & Tọa Đàm</UiText>
                    </h4>
                    {hasSpeakers ? (
                      <ul className="grid gap-2 sm:grid-cols-2">
                        {session.speakers.map((speaker) => (
                          <li
                            key={speaker.id}
                            className="flex items-start gap-3 rounded-xl border border-brand-divider bg-card p-3"
                          >
                            <span className="relative grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/10">
                              {speaker.avatarUrl ? (
                                <Image src={speaker.avatarUrl} alt="" fill sizes="40px" unoptimized className="object-cover object-top" />
                              ) : (
                                <HefIcon name="UserRound" size="sm" variant="jade" aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <h5 className="text-sm font-semibold text-foreground">
                                  <PersonName>{speaker.name}</PersonName>
                                </h5>
                                {speaker.degree && (
                                  <Badge className="bg-hef-jade px-1.5 py-0 text-primary-foreground">
                                    <TranslatedText>{speaker.degree}</TranslatedText>
                                  </Badge>
                                )}
                              </div>
                              {speaker.title && <p className="text-xs text-muted-foreground">
                                <TranslatedText>{speaker.title}</TranslatedText>
                              </p>}
                              {speaker.topicSummary && (
                                <p className="text-xs text-brand-primary-text italic">
                                  <TranslatedText>{speaker.topicSummary}</TranslatedText>
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="rounded-xl bg-hef-ivory px-3 py-2 text-sm text-brand-subtle-text">
                        <UiText>Phiên này chưa có diễn giả. Danh sách sẽ được cập nhật sau.</UiText>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-brand-subtle-text">
                    {session.room && <span className="flex items-center gap-1.5">
                      <HefIcon name="MapPin" size="xs" variant="gold" aria-hidden="true" />
                      <span>
                        <UiText>Địa điểm: </UiText>
                        <TranslatedText>{session.room}</TranslatedText>
                      </span>
                    </span>}
                    <Link href={session.order <= homeSessionLimit ? `/${forumSessionHref(session.id)}` : "/#phien-noi-bat"}
                      className="inline-flex items-center gap-1 font-semibold text-brand-primary-text hover:underline">
                      <HefIcon name="ArrowLeft" size="xs" aria-hidden />
                      <UiText>Về chương trình trên Trang chủ</UiText>
                    </Link>
                    <a
                      href="#tai-lieu"
                      className="flex items-center gap-1 font-semibold text-brand-primary-text hover:underline"
                    >
                      <UiText>Tài liệu tham luận phiên này</UiText>
                      <HefIcon name="ArrowRight" size="xs" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
