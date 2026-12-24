"use client";

import { useId, useState } from "react";
import { ChevronDown, MapPin, Phone, Mail, Clock, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContactInfo, ContactFaq } from "../types/contact.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface ContactInfoSectionProps {
  info: ContactInfo;
  faqTitle?: string;
  faqs: ContactFaq[];
  showInfo?: boolean;
  showFaq?: boolean;
  compactFaq?: boolean;
}

export function ContactInfoSection({
  info,
  faqTitle,
  faqs,
  showInfo = true,
  showFaq = true,
  compactFaq = false,
}: ContactInfoSectionProps) {
  const faqId = useId();
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {/* Thông tin thường trực (từ props.info) */}
      {showInfo && (
        <div className="space-y-4 rounded-2xl border border-brand-divider bg-card p-4 shadow-xs sm:p-5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary-text block">
              <UiText>Thông tin liên hệ</UiText>
            </span>
            <h3 className="text-xl font-bold text-hef-charcoal leading-snug">
              <TranslatedText>{info.title}</TranslatedText>
            </h3>
          </div>

          <div className="space-y-2.5 text-xs text-hef-charcoal sm:text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-hef-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-brand-subtle-text block">
                  <UiText>Trụ sở tiếp nhận:</UiText>
                </span>
                <span className="font-medium">
                  <TranslatedText>{info.address}</TranslatedText>
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-hef-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-brand-subtle-text block">
                  <UiText>Đường dây nóng (Hotline):</UiText>
                </span>
                <span className="font-semibold text-brand-primary-text">{info.hotline}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-hef-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-brand-subtle-text block">
                  <UiText>Hòm thư điện tử công vụ:</UiText>
                </span>
                <span className="font-medium text-hef-charcoal">{info.email}</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-hef-gold shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-brand-subtle-text block">
                  <UiText>Thời gian làm việc:</UiText>
                </span>
                <span className="font-medium text-brand-subtle-text">
                  <TranslatedText>{info.workingHours}</TranslatedText>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Câu hỏi thường gặp FAQ (từ props.faq) */}
      {showFaq && faqs.length > 0 && (
        <section id="contact-faq" aria-labelledby={faqId} className="overflow-hidden rounded-2xl border border-brand-divider bg-card">
          <h3 id={faqId} className="flex items-center gap-2 border-b border-brand-divider bg-brand-soft px-4 py-3 text-sm font-bold text-brand-primary-text sm:px-5">
            <HelpCircle className="size-4 shrink-0" aria-hidden />
            <TranslatedText>{faqTitle || "Giải Đáp Thường Gặp (FAQ)"}</TranslatedText>
          </h3>

          <div className={cn("divide-y divide-brand-divider/70", compactFaq && "lg:max-h-72 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-gutter:stable]")}>
            {faqs.map(({ question, answer }, index) => {
              const key = `${index}-${question}`;
              const panelId = `${faqId}-answer-${index}`;
              const expanded = openQuestion === key;
              return (
                <div key={key} className={expanded ? "bg-brand-soft/50" : undefined}>
                  <h4>
                    <button type="button" aria-expanded={expanded} aria-controls={panelId}
                      onClick={() => setOpenQuestion(expanded ? null : key)}
                      className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-semibold leading-snug text-foreground hover:bg-brand-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-5">
                      <span className="min-w-0 wrap-anywhere"><TranslatedText>{question}</TranslatedText></span>
                      <ChevronDown className={cn("size-4 shrink-0 text-brand-primary-text motion-safe:transition-transform", expanded && "rotate-180")} aria-hidden />
                    </button>
                  </h4>
                  <p id={panelId} hidden={!expanded} className="wrap-anywhere px-4 pb-3 text-sm leading-relaxed whitespace-pre-line text-brand-subtle-text sm:px-5">
                    <TranslatedText>{answer}</TranslatedText>
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
