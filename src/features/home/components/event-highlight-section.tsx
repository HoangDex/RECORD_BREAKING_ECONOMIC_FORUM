/**
 * COMPONENT: KỲ DIỄN ĐÀN NỔI BẬT (EVENT HIGHLIGHT SECTION)
 * Thiết kế mới theo yêu cầu:
 * - Tên kỳ & Tên phiên
 * - Mô tả chi tiết
 * - Diễn giả với ảnh đại diện (khi bấm vào hiện modal thông tin diễn giả)
 * - Phiên & thời gian diễn ra
 * - Bố cục Fullwidth hiện đại, đạt chuẩn thẩm mỹ di sản
 */

"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/app-link";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Users,
  CheckCircle,
  X,
  Building2,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HefIcon } from "@/components/icons";
import { FadeIn } from "@/components/animations";
import { forumSessionAnchor, forumSessionHref, forumSessionTitle } from "@/features/forum/components/forum-session-link";
import { homeAgendaHeading } from "../data/home-event-agenda";
import type { EventHighlight, EventSpeaker } from "../types/home.types";
import {
  UiText,
  TranslatedText,
  useLanguage,
  usePersonNames,
  ContributorList,
} from "@/features/i18n/client";

interface EventHighlightSectionProps {
  event: EventHighlight;
}

export function EventHighlightSection({ event }: EventHighlightSectionProps) {
  const { personName, portraitAlt } = usePersonNames();
  const language = useLanguage();
  const translateLabel = (text: string) => language?.t(text) ?? text;
  // State quản lý xem thông tin chi tiết diễn giả (Modal)
  const [selectedSpeaker, setSelectedSpeaker] = useState<EventSpeaker | null>(null);

  return (
    <section id="chuong-trinh-dien-dan" className="scroll-mt-28 py-16 sm:py-24 bg-linear-to-b from-background to-brand-footer/75 border-b border-border">
      <div className="w-full max-w-[1840px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24 space-y-10">
        {/* ======================================================== */}
        {/* 1. TIÊU ĐỀ KHỐI & TRẠNG THÁI                             */}
        {/* ======================================================== */}
        <FadeIn
          direction="up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-accent-light text-brand-on-accent-light text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-hef-gold" />
              <span>
                <TranslatedText>{event.edition}</TranslatedText>
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-bold text-brand-primary-text leading-tight">
              {event.forumPublished ? (
                <Link href="/forum" className="hover:underline underline-offset-4">
                  <TranslatedText>{event.heading || event.title}</TranslatedText>
                </Link>
              ) : <TranslatedText>{event.heading || event.title}</TranslatedText>}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
              <TranslatedText>
                {event.subHeading ||
                  "Không gian học thuật và đối thoại đa chiều lớn nhất trong năm về chính sách, nguồn vốn và giải pháp chuyển hóa di sản thành tài sản phát triển kinh tế bền vững."}
              </TranslatedText>
            </p>
          </div>

          <Badge className="bg-hef-jade text-primary-foreground px-4 py-2 text-xs sm:text-sm font-bold self-start md:self-auto border border-hef-gold/50 shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mr-2 animate-pulse" />
            <TranslatedText>{event.statusBadge}</TranslatedText>
          </Badge>
        </FadeIn>

        {/* ======================================================== */}
        {/* 2. THẺ CHÍNH KỲ DIỄN ĐÀN NỔI BẬT & CÁC PHIÊN NGHỊ SỰ     */}
        {/* Gom chung toàn bộ thông tin & các phiên vào 1 card duy   */}
        {/* nhất, không tách nhỏ thành nhiều khối viền lắt nhắt       */}
        {/* ======================================================== */}
        <FadeIn
          direction="up"
          delay={0.1}
          className="rounded-3xl bg-card border border-border shadow-md overflow-hidden"
        >
          {/* PHẦN 1: TỔNG QUAN CHỦ ĐỀ TOÀN THỂ & 4 THÔNG SỐ CỐT LÕI */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* CỘT TRÁI: ẢNH BANNER SỰ KIỆN */}
            <div className="lg:col-span-5 relative min-h-[320px] sm:min-h-[380px] lg:min-h-full bg-hef-jade-dark overflow-hidden group">
              <Image
                src={
                  event.bannerUrl ||
                  "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&h=800&q=85"
                }
                alt={event.title}
                fill
                sizes="(max-width: 1024px) 100vw, 550px"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/30" />

              <div className="absolute bottom-5 left-5 right-5 text-white">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-hef-jade/90 text-brand-accent-light text-[11px] font-bold uppercase tracking-widest mb-2 border border-brand-accent-light/40 shadow-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    <TranslatedText>{event.edition || "Kỳ Diễn Đàn 2026"}</TranslatedText>
                  </span>
                </span>
                <p className="text-xs sm:text-sm font-serif font-bold text-white/95 leading-snug drop-shadow-sm">
                  <TranslatedText>
                    {event.theme || "Kinh tế di sản trong kỷ nguyên số"}
                  </TranslatedText>
                </p>
              </div>
            </div>

            {/* CỘT PHẢI: NỘI DUNG CHỦ ĐỀ & 4 THÔNG SỐ CỐT LÕI */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
              {/* Tên & Mô tả chủ đề */}
              <div className="space-y-3">
                <div className="inline-block px-3 py-1 rounded-md bg-hef-gold/15 text-brand-accent-ink text-xs font-bold uppercase tracking-wider">
                  <UiText>Chủ đề nghị sự toàn thể</UiText>
                </div>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-brand-primary-text leading-tight sm:leading-snug">
                  <TranslatedText>{event.title}</TranslatedText>
                </h3>
                <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                  <TranslatedText>{event.description}</TranslatedText>
                </p>
              </div>

              {/* 4 Chỉ số & Thông tin cốt lõi (2x2 grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 sm:p-5 rounded-2xl bg-background/80 border border-border text-xs sm:text-sm">
                <div className="flex items-start gap-3 min-w-0">
                  <Calendar className="w-5 h-5 text-hef-gold shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] text-brand-support-text font-semibold uppercase tracking-wider block">
                      <UiText>Thời gian diễn ra:</UiText>
                    </span>
                    <span className="font-bold text-brand-primary-text text-xs sm:text-sm mt-0.5 block break-words">
                      {event.dates}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0">
                  <MapPin className="w-5 h-5 text-brand-primary-text shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] text-brand-support-text font-semibold uppercase tracking-wider block">
                      <UiText>Địa điểm tổ chức:</UiText>
                    </span>
                    <span
                      className="font-bold text-brand-primary-text text-xs sm:text-sm mt-0.5 block break-words line-clamp-2"
                      title={event.location}
                    >
                      <TranslatedText>{event.location}</TranslatedText>
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0">
                  <Users className="w-5 h-5 text-hef-gold shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] text-brand-support-text font-semibold uppercase tracking-wider block">
                      <UiText>Quy mô đại biểu:</UiText>
                    </span>
                    <span className="font-bold text-brand-primary-text text-xs sm:text-sm mt-0.5 block break-words">
                      <TranslatedText>{event.scaleDescription || `${event.attendeesExpected}+ Đại biểu`}</TranslatedText>
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 min-w-0">
                  <Clock className="w-5 h-5 text-brand-primary-text shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] text-brand-support-text font-semibold uppercase tracking-wider block">
                      <UiText>Hạn chót đăng ký:</UiText>
                    </span>
                    <span className="font-bold text-brand-primary-text text-xs sm:text-sm mt-0.5 block break-words">
                      <UiText>Trước ngày </UiText>
                      <TranslatedText>{event.registrationDeadline}</TranslatedText>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PHẦN 2: CHƯƠNG TRÌNH CÁC PHIÊN NGHỊ SỰ (GOM CHUNG LIỀN MẠCH, KHÔNG TÁCH NHIỀU BORDER HỘP) */}
          {event.sessions.length > 0 && <div id="phien-noi-bat" className="scroll-mt-28 border-t border-border bg-card p-6 sm:p-8 lg:p-10 space-y-6">
            {/* Tiêu đề phần lịch trình các phiên */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/70">
              <div>
                <h4 className="text-xl sm:text-2xl font-serif font-bold text-brand-primary-text flex items-center gap-2">
                  <HefIcon name="Layers" size="sm" variant="gold" />
                  <span>
                    <TranslatedText>{event.agendaTitle || homeAgendaHeading.title}</TranslatedText>
                  </span>
                </h4>
                {(event.agendaDescription ?? homeAgendaHeading.subtitle) && (
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    <TranslatedText>{event.agendaDescription ?? homeAgendaHeading.subtitle}</TranslatedText>
                  </p>
                )}
              </div>

              <Badge
                variant="outline"
                className="border-hef-jade/30 text-brand-primary-text bg-background text-xs font-semibold px-3 py-1.5 self-start sm:self-auto shadow-2xs"
              >
                <span>{String(event.sessions.length).padStart(2, "0")} <UiText>Phiên nổi bật</UiText></span>
              </Badge>
            </div>

            {/* Danh sách các phiên: Liệt kê dạng timeline/agenda phân cách bằng border-b mảnh (divide-y) */}
            <div className="divide-y divide-border/70">
              {event.sessions.map((session, idx) => (
                <article key={session.id} id={forumSessionAnchor(session.id)} className="relative scroll-mt-28 py-6 first:pt-2 last:pb-2 space-y-3.5 hover:bg-brand-soft/40">
                  {/* Hàng 1: Badge phiên, Thời gian & Phòng họp */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge className="bg-hef-jade text-primary-foreground font-bold text-xs px-2.5 py-0.5">
                        <UiText>Phiên </UiText>
                        {session.order || idx + 1}
                      </Badge>
                      <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-brand-primary-text">
                        <Clock className="w-4 h-4 text-hef-gold" />
                        <span>
                          {[session.date, session.time].filter(Boolean).join(" • ")}
                        </span>
                      </div>
                    </div>

                    {session.room && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-medium bg-background px-3 py-1 rounded-full border border-border">
                        <MapPin className="w-3.5 h-3.5 text-hef-gold" />
                        <span>
                          <TranslatedText>{session.room}</TranslatedText>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Hàng 2: Tên & Mô tả phiên */}
                  <div className="space-y-1.5">
                    {session.subTitle && (
                      <span className="text-xs font-bold uppercase tracking-wider text-hef-gold block">
                        <TranslatedText>{session.subTitle}</TranslatedText>
                      </span>
                    )}

                    <h5 className="text-base sm:text-lg lg:text-xl font-serif font-bold text-brand-primary-text leading-snug">
                      <Link href={`/forum${forumSessionHref(session.id)}`} className="group flex flex-wrap items-center justify-between gap-2 after:absolute after:inset-0">
                        <span className="min-w-0 flex-1 basis-64 group-hover:underline underline-offset-4">
                          <TranslatedText>{forumSessionTitle(session.title)}</TranslatedText>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold">
                          <UiText>Xem chi tiết phiên</UiText><ArrowRight className="size-4" aria-hidden />
                        </span>
                      </Link>
                    </h5>

                    {session.description && (
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        <TranslatedText>{session.description}</TranslatedText>
                      </p>
                    )}

                    {session.chairperson && (
                      <p className="text-xs font-semibold text-brand-primary-text pt-0.5">
                        <span className="text-brand-accent-ink">
                          <UiText>Chủ trì phiên:</UiText>
                        </span>{" "}
                        <ContributorList>{session.chairperson}</ContributorList>
                      </p>
                    )}
                  </div>

                  {/* Hàng 3: Diễn giả của phiên (dạng chip gọn gàng) */}
                  {!session.speakers?.length ? (
                    <p className="text-xs text-muted-foreground"><UiText>Chưa có diễn giả</UiText></p>
                  ) : (
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-brand-support-text uppercase tracking-wider flex items-center gap-1 mr-1 shrink-0">
                        <Users className="w-3.5 h-3.5 text-hef-gold" />
                        <UiText> Diễn giả:</UiText>
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {session.speakers.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => setSelectedSpeaker(sp)}
                            className="relative z-10 group inline-flex max-w-full items-center gap-2 p-1.5 pr-3 rounded-xl bg-background hover:bg-brand-footer border border-border hover:border-hef-gold transition-all cursor-pointer text-left shadow-2xs"
                          >
                            <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-lg overflow-hidden shrink-0 border border-hef-gold/40 bg-muted">
                              {sp.avatarUrl ? <Image
                                src={sp.avatarUrl}
                                alt={portraitAlt(sp.name, sp.name)}
                                fill
                                sizes="32px"
                                className="object-cover transition-transform group-hover:scale-105"
                              /> : <Users className="size-full p-1.5" aria-hidden />}
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-brand-primary-text group-hover:text-hef-jade-dark block truncate">
                                {personName(sp.name)}
                              </span>
                              <span className="text-[10px] text-brand-support-text block truncate max-w-[140px] sm:max-w-[180px]">
                                <TranslatedText>{sp.organization || sp.title}</TranslatedText>
                              </span>
                            </div>
                            <ArrowRight className="w-3 h-3 text-hef-gold group-hover:translate-x-0.5 transition-transform shrink-0 ml-0.5" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>}

          {/* PHẦN 3: CỤM NÚT HÀNH ĐỘNG CUỐI THẺ DIỄN ĐÀN (CTA FOOTER) */}
          <div className="border-t border-border bg-background/90 p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <TranslatedText>
                  Miễn phí tham dự phiên toàn thể cho các nhà khoa học, đại diện hiệp hội & sinh
                  viên.
                </TranslatedText>
              </span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Link
                href={event.registrationUrl || "/lien-he?loai=tham-du#contact-form"}
                className="w-full sm:w-auto"
              >
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground font-bold border border-hef-gold/50 shadow-md cursor-pointer px-7 h-11 text-xs sm:text-sm"
                >
                  <span>
                    <UiText>Đăng ký tham dự đại biểu</UiText>
                  </span>
                  <HefIcon name={event.registrationIcon} fallback="ArrowRight" size="sm" className="ml-2" aria-hidden />
                </Button>
              </Link>

              {event.forumPublished && (
                <Link href={event.sessions.length ? "/forum#cac-phien" : "/forum"} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border bg-card px-5 text-center text-sm font-bold text-brand-primary-text hover:bg-brand-soft sm:w-auto">
                  <UiText>{event.sessions.length ? "Xem tất cả phiên" : "Xem diễn đàn"}</UiText>
                  <HefIcon name={event.forumIcon} fallback="ArrowRight" size="sm" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </FadeIn>
      </div>

      {/* ======================================================== */}
      {/* 6. MODAL CHI TIẾT THÔNG TIN DIỄN GIẢ (SPEAKER DIALOG)    */}
      {/* ======================================================== */}
      {selectedSpeaker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="speaker-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedSpeaker(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card border-2 border-hef-gold/60 shadow-2xl p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nút đóng modal */}
            <button
              type="button"
              onClick={() => setSelectedSpeaker(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-muted-foreground hover:text-brand-primary-text hover:bg-black/5 transition-colors cursor-pointer"
              aria-label={translateLabel("Đóng cửa sổ")}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Chi tiết diễn giả */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              {/* Cột Trái: Ảnh chân dung */}
              <div className="sm:col-span-5 flex flex-col items-center">
                <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-hef-gold shadow-md bg-muted">
                  {selectedSpeaker.avatarUrl ? <Image
                    src={selectedSpeaker.avatarUrl}
                    alt={portraitAlt(selectedSpeaker.name, selectedSpeaker.name)}
                    fill
                    sizes="(max-width: 640px) 100vw, 240px"
                    className="object-cover"
                    priority
                  /> : <Users className="size-full p-8" aria-hidden />}
                  {selectedSpeaker.degree && (
                    <div className="absolute top-2 left-2">
                      <Badge className="bg-hef-jade text-primary-foreground border border-hef-gold/50 font-bold">
                        <TranslatedText>{selectedSpeaker.degree}</TranslatedText>
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="w-full mt-3 flex items-center justify-between text-xs text-muted-foreground px-1">
                  <span className="flex items-center gap-1 text-hef-gold font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <UiText> Diễn giả chính thức</UiText>
                  </span>
                  <span>
                    <TranslatedText>{event.edition}</TranslatedText>
                  </span>
                </div>
              </div>

              {/* Cột Phải: Thông tin chức vụ & bài tham luận */}
              <div className="sm:col-span-7 space-y-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-hef-gold block">
                    <TranslatedText>
                      {selectedSpeaker.sessionTitle || "Phiên Nghị Sự Diễn Đàn"}
                    </TranslatedText>
                  </span>
                  <h3
                    id="speaker-modal-title"
                    className="text-xl sm:text-2xl font-serif font-bold text-brand-primary-text mt-1"
                  >
                    {personName(selectedSpeaker.name)}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-foreground mt-0.5">
                    <TranslatedText>{selectedSpeaker.title}</TranslatedText>
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                    <Building2 className="w-3.5 h-3.5 text-hef-gold shrink-0" />
                    <TranslatedText>{selectedSpeaker.organization}</TranslatedText>
                  </p>
                </div>

                {/* Tham luận chính */}
                {selectedSpeaker.topicSummary && (
                  <div className="p-3.5 rounded-xl bg-background border border-border space-y-1">
                    <span className="text-[11px] font-bold uppercase text-brand-primary-text flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-hef-gold" />
                      <UiText>Chủ đề tham luận:</UiText>
                    </span>
                    <p className="text-xs font-semibold text-foreground italic leading-relaxed">
                      &ldquo;<TranslatedText>{selectedSpeaker.topicSummary}</TranslatedText>&rdquo;
                    </p>
                  </div>
                )}

                {/* Tiểu sử */}
                {selectedSpeaker.bio && (
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-brand-primary-text uppercase tracking-wider block">
                      <UiText>Tiểu sử & Kinh nghiệm:</UiText>
                    </span>
                    <p className="text-xs sm:text-sm text-foreground leading-relaxed">
                      <TranslatedText>{selectedSpeaker.bio}</TranslatedText>
                    </p>
                  </div>
                )}

                {/* Nút đăng ký */}
                <div className="pt-2 flex items-center gap-2">
                  <Link href={event.registrationUrl} className="flex-1">
                    <Button
                      size="sm"
                      className="w-full bg-hef-jade hover:bg-hef-jade-dark text-primary-foreground font-bold border border-hef-gold/40 text-xs"
                    >
                      <UiText>Đăng ký nghe tham luận</UiText>
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedSpeaker(null)}
                    className="border-border text-xs font-semibold"
                  >
                    <UiText>Đóng</UiText>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
