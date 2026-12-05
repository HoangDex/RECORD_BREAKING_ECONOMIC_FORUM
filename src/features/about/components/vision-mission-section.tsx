/**
 * COMPONENT: TẦM NHÌN – SỨ MỆNH – GIÁ TRỊ CỐT LÕI (MỤC 6.1)
 * Wireframe: 2 thẻ lớn cạnh nhau trên desktop, xếp dọc trên mobile
 */

"use client";

import React from "react";
import { Eye, Target, Compass, Sparkles, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HefIcon } from "@/components/icons";
import type { VisionMission } from "../types/about.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface VisionMissionSectionProps {
  data: VisionMission;
}

export function VisionMissionSection({ data }: VisionMissionSectionProps) {
  return (
    <section id="about" className="py-12 sm:py-16 scroll-mt-28">
      <div className="w-full max-w-[1840px] 2xl:max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
        {/* Phần Dẫn Nhập Tôn Chỉ Nền Tảng */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hef-jade/10 text-brand-primary-text dark:text-hef-gold text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>
              <UiText>Mục 6.1 • Tôn Chỉ Diễn Đàn</UiText>
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory leading-tight">
            <UiText>Nền Tảng Kết Nối & Kiến Tạo Kinh Tế Di Sản</UiText>
          </h2>
          <p className="mt-4 text-base text-foreground/80 leading-relaxed text-justify sm:text-center">
            <TranslatedText>{data.aboutPlatform}</TranslatedText>
          </p>
        </div>

        {/* Wireframe Desktop: 2 thẻ lớn cạnh nhau | Mobile: xếp dọc */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-12">
          {/* THẺ TẦM NHÌN */}
          <Card className="relative overflow-hidden border-2 border-hef-gold/40 bg-gradient-to-br from-card via-card to-hef-gold/5 shadow-md hover:shadow-lg transition-shadow">
            <div className="absolute top-0 right-0 w-32 h-32 bg-hef-gold/10 rounded-bl-full pointer-events-none" />
            <CardHeader className="pb-3 flex flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-hef-jade text-hef-gold flex items-center justify-center shrink-0 shadow-xs">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-hef-gold">
                  <UiText>Định hướng dài hạn</UiText>
                </span>
                <CardTitle className="text-xl sm:text-2xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory">
                  <UiText>TẦM NHÌN</UiText>
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-base sm:text-lg font-medium text-foreground/90 leading-relaxed italic border-l-4 border-hef-gold pl-4 my-2">
                &ldquo;<TranslatedText>{data.vision}</TranslatedText>&rdquo;
              </p>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                <TranslatedText>
                  Khẳng định vị thế Diễn đàn là trung tâm tri thức, đối thoại chính sách và thẩm
                  định mô hình thực hành kinh tế di sản hàng đầu, kết nối chặt chẽ giữa Việt Nam và
                  mạng lưới bảo tồn quốc tế.
                </TranslatedText>
              </p>
            </CardContent>
          </Card>

          {/* THẺ SỨ MỆNH */}
          <Card className="relative overflow-hidden border-2 border-hef-jade/30 bg-gradient-to-br from-card via-card to-hef-jade/5 shadow-md hover:shadow-lg transition-shadow">
            <div className="absolute top-0 right-0 w-32 h-32 bg-hef-jade/10 rounded-bl-full pointer-events-none" />
            <CardHeader className="pb-3 flex flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-hef-gold text-secondary-foreground flex items-center justify-center shrink-0 shadow-xs">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-primary-text dark:text-hef-gold">
                  <UiText>Cam kết hành động</UiText>
                </span>
                <CardTitle className="text-xl sm:text-2xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory">
                  <UiText>SỨ MỆNH</UiText>
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-base sm:text-lg font-medium text-foreground/90 leading-relaxed italic border-l-4 border-hef-jade pl-4 my-2">
                &ldquo;<TranslatedText>{data.mission}</TranslatedText>&rdquo;
              </p>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                <TranslatedText>
                  Biến tài nguyên di sản thành động lực tăng trưởng bao trùm, đảm bảo sự cân bằng
                  hài hòa giữa bảo tồn di tích cổ và sinh kế phồn vinh cho cộng đồng người dân bản
                  địa.
                </TranslatedText>
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 5 GIÁ TRỊ CỐT LÕI */}
        <div className="rounded-2xl bg-muted/40 border border-border p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-border">
            <div>
              <span className="text-xs font-bold tracking-widest text-hef-gold uppercase">
                <UiText>Hệ giá trị cốt lõi</UiText>
              </span>
              <h3 className="text-lg sm:text-2xl font-serif font-bold text-brand-primary-text dark:text-hef-ivory">
                <UiText>5 Giá Trị Định Hình Mọi Hoạt Động Của Diễn Đàn</UiText>
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Sparkles className="w-4 h-4 text-hef-gold" />
              <span>
                <UiText>Chuẩn mực văn hóa & hành động</UiText>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {data.coreValues.map((val, idx) => (
              <div
                key={val.id}
                className="group relative bg-card p-5 rounded-xl border border-border hover:border-hef-gold transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-hef-jade/10 text-brand-primary-text dark:text-hef-gold flex items-center justify-center mb-3 group-hover:bg-hef-jade group-hover:text-hef-gold transition-colors">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <HefIcon name={val.iconName} size="sm" variant="current" />
                  </div>
                  <div className="text-xs font-bold text-hef-gold mb-1">
                    0{idx + 1}
                    <UiText>. GIÁ TRỊ</UiText>
                  </div>
                  <h4 className="text-base font-bold font-serif text-foreground mb-2">
                    <TranslatedText>{val.title}</TranslatedText>
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <TranslatedText>{val.description}</TranslatedText>
                  </p>
                </div>
                <div className="mt-4 pt-2 border-t border-border/50 flex items-center gap-1 text-[11px] text-brand-primary-text dark:text-hef-gold font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <UiText> Chuẩn mực HEF</UiText>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
