"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ContactFormConfig } from "../types/contact.types";
import { UiText, TranslatedText, useLanguage, useTranslation } from "@/features/i18n/client";
import { submitContactAction } from "../actions/contact.actions";
import {
  contactFormAnchor, contactRequestEvent, contactRequestLabels, defaultContactRequestOptions,
  findContactRequestOption, getContactRequestType,
} from "../data/contact-request-types";

const DEFAULT_CONTACT_FORM_CONFIG: ContactFormConfig = {
  title: "Biểu Mẫu Tiếp Nhận Chính Thức",
  description:
    "Vui lòng chọn đúng nhóm nhu cầu để Ban Thư ký phân công chuyên viên phụ trách phù hợp.",
  consentText:
    "Tôi xác nhận đồng ý để Diễn đàn lưu trữ và xử lý thông tin liên hệ cho mục đích điều phối công vụ theo Quy định bảo vệ dữ liệu cá nhân.",
  submitLabel: "Gửi yêu cầu chính thức",
  fields: {
    type: {
      label: "Nhóm Yêu Cầu *",
      options: defaultContactRequestOptions,
    },
    fullName: { label: "Họ và tên *", placeholder: "Nguyễn Văn A" },
    organization: {
      label: "Đơn vị / Cơ quan *",
      placeholder: "Tên viện, trường, doanh nghiệp...",
    },
    position: {
      label: "Chức danh / Học vị",
      placeholder: "Chuyên viên, Giám đốc, PGS.TS...",
    },
    phone: { label: "Số điện thoại liên hệ *", placeholder: "09xx xxx xxx" },
    email: { label: "Email công vụ / cá nhân *", placeholder: "email@example.com" },
    message: {
      label: "Nội dung yêu cầu / Ghi chú trao đổi *",
      placeholder: "Mô tả tóm tắt nội dung Quý vị muốn trao đổi cùng Ban Thư ký Diễn đàn...",
    },
  },
};

interface ContactFormProps {
  formConfig?: ContactFormConfig;
}

export function ContactForm({ formConfig = DEFAULT_CONTACT_FORM_CONFIG }: ContactFormProps) {
  const { fields } = formConfig;
  const language = useLanguage();
  const organizationPlaceholder = useTranslation(fields.organization.placeholder);
  const positionPlaceholder = useTranslation(fields.position.placeholder);
  const messagePlaceholder = useTranslation(fields.message.placeholder);
  const searchParams = useSearchParams();
  const queryLoai = searchParams.get("loai");
  const type = getContactRequestType(queryLoai);
  const customOptions = fields.type.options;
  const configuredOptions = customOptions?.length ? customOptions : defaultContactRequestOptions;
  const matchingOption = findContactRequestOption(configuredOptions, queryLoai);
  const options = type && !matchingOption ? [...configuredOptions, contactRequestLabels[type]] : configuredOptions;

  const [selectedType, setSelectedType] = useState<{ query: string | null; value: string }>();
  if (selectedType && selectedType.query !== queryLoai) setSelectedType(undefined);
  const requestType =
    (selectedType?.query === queryLoai ? selectedType.value : undefined) ??
    matchingOption ??
    (type ? contactRequestLabels[type] : options[0]);

  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [position, setPosition] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    trackingCode?: string;
    message?: string;
  } | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  useEffect(() => {
    const scrollToForm = () => {
      if (window.location.hash !== `#${contactFormAnchor}`) return;
      document.getElementById(contactFormAnchor)?.scrollIntoView({ block: "start" });
    };
    const followRequest = () => {
      setSelectedType(undefined);
      setResult(null);
      window.requestAnimationFrame(scrollToForm);
    };
    const frame = window.requestAnimationFrame(scrollToForm);
    window.addEventListener(contactRequestEvent, followRequest);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(contactRequestEvent, followRequest);
    };
  }, [queryLoai]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      const prompt = "Quý vị vui lòng đồng ý với chính sách dữ liệu cá nhân.";
      alert(language?.t(prompt) ?? prompt);
      return;
    }

    setIsSubmitting(true);
    setResult(null);
    setSubmittedQuery(queryLoai);
    try {
      setResult(
        await submitContactAction({
          requestType,
          fullName,
          organization,
          position,
          email,
          phone,
          message,
          consentDataPolicy: consent,
        })
      );
    } catch {
      setResult({
        success: false,
        message: "Hệ thống chưa lưu được yêu cầu. Vui lòng thử lại sau.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result?.success && submittedQuery === queryLoai) {
    return (
      <div id={contactFormAnchor} className="scroll-mt-28 p-8 sm:p-12 bg-card rounded-3xl border border-brand-divider shadow-xs text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-hef-jade/10 text-brand-primary-text flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold text-brand-primary-text">
          <UiText>Gửi Yêu Cầu Thành Công!</UiText>
        </h3>
        <div className="inline-block p-3 bg-hef-ivory rounded-xl border border-brand-divider text-sm font-mono text-brand-primary-text">
          <UiText>Mã số tiếp nhận: </UiText>
          <strong>{result.trackingCode}</strong>
        </div>
        <p className="text-sm text-brand-subtle-text max-w-md mx-auto leading-relaxed">
          <UiText>{result.message ?? ""}</UiText>
          <TranslatedText> Ban Thư ký sẽ phản hồi chi tiết tới địa chỉ email</TranslatedText>{" "}
          <strong>{email}</strong>
          <TranslatedText> hoặc hotline của Quý đơn vị.</TranslatedText>
        </p>
        <div className="pt-3">
          <Button
            variant="outline"
            className="border-hef-jade text-brand-primary-text hover:bg-hef-jade/10 font-medium"
            onClick={() => {
              setResult(null);
              setMessage("");
            }}
          >
            <UiText>Gửi thêm yêu cầu khác</UiText>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div id="form" className="scroll-mt-28">
      <form
        id={contactFormAnchor}
        onSubmit={handleSubmit}
        className="scroll-mt-28 p-6 sm:p-8 bg-card rounded-3xl border border-brand-divider shadow-xs space-y-5"
      >
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-brand-primary-text">
            <TranslatedText>{formConfig.title}</TranslatedText>
          </h3>
          <p className="text-xs text-brand-subtle-text">
            <TranslatedText>{formConfig.description}</TranslatedText>
          </p>
        </div>

        {/* Nhóm yêu cầu */}
        <div className="space-y-1.5">
          <label htmlFor="contact-request-type" className="text-xs font-semibold text-hef-charcoal">
            <TranslatedText>{fields.type.label}</TranslatedText>
          </label>
          <select
            id="contact-request-type"
            name="requestType"
            className="w-full text-xs h-10 px-3 rounded-lg border border-input bg-brand-soft text-foreground focus-visible:border-ring focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            value={requestType}
            onChange={(event) => setSelectedType({ query: queryLoai, value: event.target.value })}
          >
            {options.map((opt) => (
              <option key={opt} value={opt}>
                <TranslatedText>{opt}</TranslatedText>
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-hef-charcoal">
              <TranslatedText>{fields.fullName.label}</TranslatedText>
            </label>
            <Input
              required
              placeholder={fields.fullName.placeholder}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="text-xs h-9.5"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-hef-charcoal">
              <TranslatedText>{fields.organization.label}</TranslatedText>
            </label>
            <Input
              required
              placeholder={organizationPlaceholder}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="text-xs h-9.5"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-hef-charcoal">
              <TranslatedText>{fields.position.label}</TranslatedText>
            </label>
            <Input
              placeholder={positionPlaceholder}
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="text-xs h-9.5"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-hef-charcoal">
              <TranslatedText>{fields.phone.label}</TranslatedText>
            </label>
            <Input
              required
              placeholder={fields.phone.placeholder}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="text-xs h-9.5"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-hef-charcoal">
            <TranslatedText>{fields.email.label}</TranslatedText>
          </label>
          <Input
            type="email"
            required
            placeholder={fields.email.placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="text-xs h-9.5"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-hef-charcoal">
            <TranslatedText>{fields.message.label}</TranslatedText>
          </label>
          <textarea
            required
            rows={4}
            placeholder={messagePlaceholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full text-xs p-3 rounded-lg border border-input bg-brand-soft text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        <div className="flex items-start gap-2 pt-1 text-xs text-brand-subtle-text">
          <input
            type="checkbox"
            id="consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 rounded accent-primary focus:ring-ring"
          />
          <label htmlFor="consent" className="cursor-pointer leading-relaxed">
            <TranslatedText>{formConfig.consentText}</TranslatedText>
          </label>
        </div>

        {result?.message && !result.success && (
          <p role="alert" className="text-sm text-destructive">
            <TranslatedText>{result.message}</TranslatedText>
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full bg-hef-jade hover:bg-hef-jade/90 text-primary-foreground gap-2 font-medium shadow-sm cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <TranslatedText>
            {isSubmitting ? "Đang xử lý tiếp nhận..." : formConfig.submitLabel}
          </TranslatedText>
        </Button>
      </form>
    </div>
  );
}
