import { MapPin, Phone, Mail, Clock, HelpCircle } from "lucide-react";
import type { ContactInfo, ContactFaq } from "../types/contact.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface ContactInfoSectionProps {
  info: ContactInfo;
  faqTitle?: string;
  faqs: ContactFaq[];
  showInfo?: boolean;
  showFaq?: boolean;
}

export function ContactInfoSection({
  info,
  faqTitle,
  faqs,
  showInfo = true,
  showFaq = true,
}: ContactInfoSectionProps) {
  return (
    <div className="space-y-8">
      {/* Thông tin thường trực (từ props.info) */}
      {showInfo && (
        <div className="p-6 sm:p-8 bg-card rounded-3xl border border-brand-divider shadow-xs space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary-text block">
              <UiText>Thông tin liên hệ</UiText>
            </span>
            <h3 className="text-xl font-bold text-hef-charcoal leading-snug">
              <TranslatedText>{info.title}</TranslatedText>
            </h3>
          </div>

          <div className="space-y-3.5 text-xs sm:text-sm text-hef-charcoal">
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
      {showFaq && (
        <div className="p-6 sm:p-8 bg-hef-ivory rounded-3xl border border-brand-divider space-y-4">
          <div className="flex items-center gap-2 text-brand-primary-text font-bold text-sm uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            <span>
              <TranslatedText>{faqTitle || "Giải Đáp Thường Gặp (FAQ)"}</TranslatedText>
            </span>
          </div>

          <div className="space-y-3 divide-y divide-brand-divider/60">
            {faqs.map((faq, idx) => (
              <div key={idx} className="pt-3 first:pt-0 space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-hef-charcoal leading-snug">
                  <TranslatedText>{faq.question}</TranslatedText>
                </h4>
                <p className="text-xs text-brand-subtle-text leading-relaxed">
                  <TranslatedText>{faq.answer}</TranslatedText>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
