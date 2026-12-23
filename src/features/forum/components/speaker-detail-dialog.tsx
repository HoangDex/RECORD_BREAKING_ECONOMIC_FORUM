"use client";

import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { HefIcon } from "@/components/icons";
import { TranslatedText, UiText, usePersonNames } from "@/features/i18n/client";
import type { ForumSession, Speaker } from "../types/forum-edition.types";
import { ForumSessionLink, forumSessionTitle } from "./forum-session-link";

interface SpeakerDetailDialogProps {
  speaker: Speaker;
  sessions: ForumSession[];
  onFollowSession: () => void;
}

export function SpeakerDetailDialog({ speaker, sessions, onFollowSession }: SpeakerDetailDialogProps) {
  const { personName, portraitAlt } = usePersonNames();

  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-[60] bg-brand-deep/65 backdrop-blur-xs" />
      <Dialog.Viewport className="fixed inset-0 z-[60] grid place-items-center p-4 sm:p-6">
        <Dialog.Popup className="w-full max-w-xl overflow-hidden rounded-2xl border border-brand-divider bg-card text-foreground shadow-2xl">
          <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain sm:max-h-[calc(100dvh-3rem)]">
            <header className="relative flex items-center gap-4 border-b border-brand-divider bg-brand-soft p-4 pr-14 sm:p-6 sm:pr-16">
              <Dialog.Close className="absolute top-3 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-brand-divider bg-card text-brand-primary-text hover:bg-muted focus-visible:outline-2 focus-visible:outline-hef-jade">
                <HefIcon name="X" size="sm" aria-hidden="true" />
                <span className="sr-only"><UiText>Đóng cửa sổ</UiText></span>
              </Dialog.Close>

              <div className="relative flex aspect-4/5 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-hef-jade/10 sm:w-24">
                {speaker.avatarUrl ? (
                  <Image
                    src={speaker.avatarUrl}
                    alt={portraitAlt(speaker.name)}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 96px, 80px"
                    className="object-cover object-top"
                  />
                ) : (
                  <HefIcon name="UserRound" size="lg" variant="jade" aria-hidden="true" />
                )}
              </div>

              <div className="min-w-0 space-y-1 wrap-break-word">
                {speaker.degree && (
                  <p className="text-xs font-semibold text-brand-primary-text">
                    <TranslatedText>{speaker.degree}</TranslatedText>
                  </p>
                )}
                <Dialog.Title className="font-serif text-lg leading-tight font-bold text-brand-primary-text sm:text-2xl">
                  {personName(speaker.name)}
                </Dialog.Title>
                <p className="text-sm font-medium"><TranslatedText>{speaker.title}</TranslatedText></p>
                <p className="text-sm text-brand-subtle-text"><TranslatedText>{speaker.organization}</TranslatedText></p>
              </div>
            </header>

            <div className="space-y-5 p-4 sm:p-6">
              <div className="space-y-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-brand-primary-text">
                  <HefIcon name="Calendar" size="xs" variant="gold" aria-hidden="true" />
                  <UiText>Phiên tham gia</UiText>
                </h3>
                {sessions.length > 0 ? (
                  <ul className="space-y-2">
                    {sessions.map((session) => (
                      <li key={session.id}>
                        <ForumSessionLink
                          sessionId={session.id}
                          onFollow={onFollowSession}
                          className="group flex items-center justify-between gap-3 rounded-lg border border-brand-divider bg-brand-soft px-3 py-2.5 text-sm text-brand-primary-text hover:border-hef-gold focus-visible:outline-2 focus-visible:outline-hef-jade"
                        >
                          <span className="min-w-0 wrap-break-word group-hover:underline">
                            <strong><UiText>Phiên </UiText>{session.order}</strong>
                            {" · "}
                            <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>
                          </span>
                          <HefIcon name="ArrowUpRight" size="xs" className="shrink-0" aria-hidden="true" />
                        </ForumSessionLink>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-brand-subtle-text"><UiText>Chưa được phân công phiên</UiText></p>
                )}
              </div>

              {speaker.topicSummary && (
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-brand-primary-text"><UiText>Chủ đề tham luận</UiText></h3>
                  <p className="text-sm leading-relaxed text-brand-subtle-text"><TranslatedText>{speaker.topicSummary}</TranslatedText></p>
                </div>
              )}

              {speaker.bio && (
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-brand-primary-text"><UiText>Tiểu sử & Kinh nghiệm</UiText></h3>
                  <p className="text-sm leading-relaxed whitespace-pre-line text-brand-subtle-text"><TranslatedText>{speaker.bio}</TranslatedText></p>
                </div>
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  );
}
