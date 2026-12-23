"use client";

import { useRef } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { HefIcon } from "@/components/icons";
import { TranslatedText, usePersonNames } from "@/features/i18n/client";
import { SpeakerDetailDialog } from "./speaker-detail-dialog";
import type { ForumSession, Speaker } from "../types/forum-edition.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";

interface ForumSpeakersSectionProps {
  speakers: Speaker[];
  sessions?: ForumSession[];
  content?: UniversalSectionProps;
}

export function ForumSpeakersSection({ speakers, sessions = [], content }: ForumSpeakersSectionProps) {
  const { personName } = usePersonNames();
  const dialogActions = useRef<Dialog.Root.Actions>(null);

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

        <Dialog.Root<Speaker> actionsRef={dialogActions}>
          {({ payload: selectedSpeaker }) => (
            <>
              <ul className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {speakers.map((speaker) => (
                  <li key={speaker.id} className="min-w-0">
                    <Dialog.Trigger
                      payload={speaker}
                      className="flex h-full w-full cursor-pointer items-center gap-3 rounded-xl border border-brand-divider bg-card p-3 text-left shadow-xs transition-colors hover:border-hef-gold hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hef-jade"
                    >
                      <span className="relative flex aspect-4/5 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-hef-jade/10 lg:w-24">
                        {speaker.avatarUrl ? (
                          <Image
                            src={speaker.avatarUrl}
                            alt=""
                            fill
                            unoptimized
                            sizes="(min-width: 1024px) 96px, 80px"
                            className="object-cover object-top"
                          />
                        ) : (
                          <HefIcon name="UserRound" size="lg" variant="jade" aria-hidden="true" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 space-y-1">
                        <span className="line-clamp-2 text-sm leading-snug font-bold wrap-break-word text-brand-primary-text sm:text-base">
                          {personName(speaker.name)}
                        </span>
                        <span className="line-clamp-2 text-xs leading-snug wrap-break-word text-foreground">
                          <TranslatedText>{speaker.title}</TranslatedText>
                        </span>
                        <span className="line-clamp-2 text-xs leading-snug wrap-break-word text-brand-subtle-text">
                          <TranslatedText>{speaker.organization}</TranslatedText>
                        </span>
                      </span>
                      <HefIcon name="ChevronRight" size="xs" variant="jade" className="shrink-0" aria-hidden="true" />
                    </Dialog.Trigger>
                  </li>
                ))}
              </ul>

              {selectedSpeaker && (
                <SpeakerDetailDialog
                  speaker={selectedSpeaker}
                  sessions={sessions.filter((session) => session.speakers.some(({ id }) => id === selectedSpeaker.id))}
                  onFollowSession={() => dialogActions.current?.close()}
                />
              )}
            </>
          )}
        </Dialog.Root>
      </div>
    </section>
  );
}
