/**
 * COMPONENT: SPEAKER DETAIL DIALOG (HỒ SƠ CHI TIẾT DIỄN GIẢ DIỄN ĐÀN)
 * Hiển thị chân dung 4:5, chức danh, đơn vị, phiên tham gia và tóm tắt bài nói theo đúng PRD
 */

"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HefIcon } from "@/components/icons";
import type { ForumSession, Speaker } from "../types/forum-edition.types";
import { UiText, TranslatedText, useLanguage, usePersonNames } from "@/features/i18n/client";
import { ForumSessionLink, forumSessionTitle } from "./forum-session-link";

interface SpeakerDetailDialogProps {
  speaker: Speaker | null;
  sessions?: ForumSession[];
  isOpen: boolean;
  onClose: () => void;
}

export function SpeakerDetailDialog({
  speaker,
  sessions = [],
  isOpen,
  onClose,
}: SpeakerDetailDialogProps) {
  const { personName, portraitAlt } = usePersonNames();
  const language = useLanguage();
  const translateLabel = (text: string) => language?.t(text) ?? text;
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !speaker) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="speaker-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-brand-soft border border-hef-gold/50 shadow-2xl rounded-2xl overflow-hidden p-0"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng */}
        <button
          onClick={onClose}
          type="button"
          aria-label={translateLabel("Đóng cửa sổ")}
          className="absolute top-3 right-3 z-20 p-2 rounded-full bg-card/80 hover:bg-card text-foreground border border-brand-divider shadow-xs transition-colors cursor-pointer"
        >
          <HefIcon name="X" size="sm" aria-hidden="true" />
        </button>

        {/* Nội dung hồ sơ diễn giả */}
        <div className="flex flex-col sm:flex-row">
          {/* Cột ảnh chân dung 4:5 */}
          <div className="relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden bg-hef-jade/10 sm:h-auto sm:min-h-64 sm:w-52">
            {speaker.avatarUrl ? (
              <Image
                src={speaker.avatarUrl}
                alt={portraitAlt(speaker.name)}
                fill
                unoptimized
                className="object-cover object-top"
                sizes="(max-width: 640px) 100vw, 208px"
              />
            ) : (
              <HefIcon name="UserRound" size="lg" variant="jade" aria-hidden="true" />
            )}
            {speaker.degree && (
              <div className="absolute top-3 left-3">
                <Badge className="bg-hef-jade text-primary-foreground font-bold text-xs px-2.5 py-0.5 shadow-sm">
                  <TranslatedText>{speaker.degree}</TranslatedText>
                </Badge>
              </div>
            )}
          </div>

          {/* Cột thông tin chi tiết */}
          <div className="p-6 sm:p-7 flex-1 space-y-4">
            <div>
              <h3
                id="speaker-dialog-title"
                className="text-xl sm:text-2xl font-serif font-bold text-brand-primary-text leading-tight"
              >
                {personName(speaker.name)}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-foreground mt-0.5">
                <TranslatedText>{speaker.title}</TranslatedText>
              </p>
              <div className="flex items-center gap-1.5 text-xs text-brand-subtle-text mt-1">
                <HefIcon name="Building" size="xs" variant="gold" aria-hidden="true" />
                <span className="line-clamp-2">
                  <TranslatedText>{speaker.organization}</TranslatedText>
                </span>
              </div>
            </div>

            {/* Phiên tham gia */}
            <div className="space-y-2 rounded-xl border border-brand-divider bg-card p-3">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-brand-primary-text">
                <HefIcon name="Calendar" size="xs" variant="gold" aria-hidden="true" />
                <UiText>Phiên tham gia</UiText>
              </h4>
              {sessions.length > 0 ? (
                <ul className="space-y-2">
                  {sessions.map((session) => (
                    <li key={session.id}>
                      <ForumSessionLink
                        sessionId={session.id}
                        onFollow={onClose}
                        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg bg-background px-2.5 py-2 text-xs text-brand-primary-text hover:underline"
                      >
                        <span>
                          <strong>
                            <UiText>Phiên </UiText>
                            {session.order}
                          </strong>
                          {" · "}
                          <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <UiText>Xem phiên</UiText>
                          <HefIcon name="ArrowUpRight" size="xs" aria-hidden="true" />
                        </span>
                      </ForumSessionLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-brand-subtle-text">
                  <UiText>Chưa được phân công phiên</UiText>
                </p>
              )}
            </div>

            {/* Chủ đề và tóm tắt bài nói */}
            {speaker.topicSummary && (
              <div className="space-y-1.5 p-3.5 bg-card rounded-xl border border-brand-divider">
                <div className="flex items-center gap-1.5 text-xs font-serif font-bold text-brand-primary-text">
                  <HefIcon name="MessageSquareQuote" size="sm" variant="gold" aria-hidden="true" />
                  <span>
                    <UiText>Chủ đề tham luận</UiText>
                  </span>
                </div>
                <p className="text-xs text-foreground font-medium leading-relaxed italic">
                  “<TranslatedText>{speaker.topicSummary}</TranslatedText>”
                </p>
              </div>
            )}

            {/* Tiểu sử tóm tắt */}
            {speaker.bio && (
              <div className="space-y-1">
                <h4 className="text-[11px] font-mono uppercase font-bold tracking-wider text-brand-caption">
                  <UiText>Tiểu sử & Kinh nghiệm</UiText>
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  <TranslatedText>{speaker.bio}</TranslatedText>
                </p>
              </div>
            )}

            {/* Điều hướng xem hồ sơ chi tiết */}
            <div className="flex justify-end border-t border-brand-divider pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                className="border-brand-divider hover:bg-muted text-xs h-8 px-3 cursor-pointer"
              >
                <UiText>Đóng</UiText>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
