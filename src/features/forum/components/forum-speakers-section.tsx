"use client";

import { useState } from "react";
import Image from "next/image";
import { HefIcon } from "@/components/icons";
import { UiText, TranslatedText, usePersonNames } from "@/features/i18n/client";
import { SpeakerDetailDialog } from "./speaker-detail-dialog";
import { ForumSessionLink, forumSessionTitle } from "./forum-session-link";
import type { ForumSession, Speaker } from "../types/forum-edition.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";

interface ForumSpeakersSectionProps {
  speakers: Speaker[];
  sessions?: ForumSession[];
  content?: UniversalSectionProps;
}

export function ForumSpeakersSection({ speakers, sessions = [], content }: ForumSpeakersSectionProps) {
  const { personName } = usePersonNames();
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const sessionsBySpeaker = new Map<string, ForumSession[]>();

  for (const session of sessions) {
    for (const { id } of session.speakers) {
      const assigned = sessionsBySpeaker.get(id);
      if (assigned) assigned.push(session);
      else sessionsBySpeaker.set(id, [session]);
    }
  }

  return (
    <section id="dien-gia" className="scroll-mt-28 py-12 sm:py-16">
      <div className="container mx-auto max-w-6xl space-y-6 px-4 sm:px-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-hef-jade/10 px-3 py-1 text-xs font-semibold tracking-wider text-brand-primary-text uppercase">
            <HefIcon name="Sparkles" size="xs" variant="gold" aria-hidden="true" />
            <TranslatedText>{content?.badge ?? "Chuyên Gia & Diễn Giả"}</TranslatedText>
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            <TranslatedText>{content?.title ?? "Diễn Giả Tiêu Biểu"}</TranslatedText>
          </h2>
          <p className="max-w-2xl text-sm text-brand-subtle-text">
            <TranslatedText>
              {content?.subtitle ?? "Các chuyên gia đầu ngành, học giả quốc tế và nhà hoạch định chính sách kinh tế di sản."}
            </TranslatedText>
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => {
            const assigned = sessionsBySpeaker.get(speaker.id) ?? [];

            return (
              <li
                key={speaker.id}
                className="flex min-w-0 flex-col rounded-xl border border-brand-divider bg-card"
              >
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setSelectedSpeaker(speaker)}
                  className="flex w-full flex-1 cursor-pointer items-center gap-3 rounded-t-xl p-3 text-left transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hef-jade"
                >
                  <span className="relative flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-hef-jade/10">
                    {speaker.avatarUrl ? (
                      <Image
                        src={speaker.avatarUrl}
                        alt=""
                        fill
                        unoptimized
                        sizes="56px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <HefIcon name="UserRound" size="sm" variant="jade" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block text-sm font-bold wrap-break-word text-brand-primary-text">
                      {personName(speaker.name)}
                    </span>
                    <span className="line-clamp-1 text-xs text-foreground">
                      <TranslatedText>{speaker.title}</TranslatedText>
                    </span>
                    <span className="line-clamp-1 text-xs text-brand-subtle-text">
                      <TranslatedText>{speaker.organization}</TranslatedText>
                    </span>
                  </span>
                  <HefIcon name="ChevronRight" size="xs" variant="jade" aria-hidden="true" />
                </button>

                {assigned.length > 0 ? (
                  <ul className="space-y-2 rounded-b-xl border-t border-brand-divider/65 bg-brand-soft px-3 py-2">
                    {assigned.map((session) => (
                      <li key={session.id}>
                        <ForumSessionLink
                          sessionId={session.id}
                          className="flex items-center justify-between gap-2 rounded text-xs text-brand-primary-text hover:underline focus-visible:ring-2 focus-visible:ring-hef-jade"
                        >
                          <span className="line-clamp-2 min-w-0 wrap-break-word">
                            <strong>
                              <UiText>Phiên </UiText>
                              {session.order}
                            </strong>
                            {" · "}
                            <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>
                          </span>
                          <span className="flex shrink-0 items-center gap-1 font-semibold">
                            <UiText>Xem phiên</UiText>
                            <HefIcon name="ArrowUpRight" size="xs" aria-hidden="true" />
                          </span>
                        </ForumSessionLink>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-b-xl border-t border-brand-divider/65 bg-brand-soft px-3 py-2 text-xs text-brand-subtle-text">
                    <UiText>Chưa được phân công phiên</UiText>
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <SpeakerDetailDialog
        speaker={selectedSpeaker}
        sessions={selectedSpeaker ? sessionsBySpeaker.get(selectedSpeaker.id) : undefined}
        isOpen={!!selectedSpeaker}
        onClose={() => setSelectedSpeaker(null)}
      />
    </section>
  );
}
