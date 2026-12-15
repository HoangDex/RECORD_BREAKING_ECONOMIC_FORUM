"use client";

import { LoadingStatus } from "@/components/ui/loading";

import {
  PublicPageSections,
  type PublicSectionLayout,
} from "@/features/pages/components/public-page-sections";
import { Suspense } from "react";
import { ContactForm } from "./contact-form";
import { ContactInfoSection } from "./contact-info-section";
import { Badge } from "@/components/ui/badge";
import { FadeIn } from "@/components/animations";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import type { ContactPageData } from "../types/contact.types";
import { TranslatedText, UiText } from "@/features/i18n/client";

interface ContactPageViewProps {
  sections?: PublicSectionLayout;
  previewSection?: string;
  heroImage?: string;
  data: ContactPageData;
}

export function ContactPageView({ data, sections, previewSection, heroImage }: ContactPageViewProps) {
  const isVisible = (key: string) => previewSection
    ? previewSection === key
    : sections?.find(({ id }) => id === key)?.isVisible !== false;
  const showInfo = isVisible("info");
  const showFaq = isVisible("faq");
  const showForm = isVisible("form");
  const showSidebar = showInfo || showFaq;
  const previewDetails = previewSection === "info" || previewSection === "faq" || previewSection === "form";
  return (
    <div>
      <PublicPageSections
        sections={sections}
        previewSection={previewSection}
        blocks={{
          hero: (
            <PageHero image={heroImage} contentClassName="space-y-4">
              {data.badge && (
                <Badge className="bg-hef-jade text-primary-foreground">
                  <TranslatedText>{data.badge}</TranslatedText>
                </Badge>
              )}
              <h1 className={pageHeroTitle}>
                <TranslatedText>{data.title}</TranslatedText>
              </h1>
              <p className="text-lg font-semibold text-brand-primary-text sm:text-xl">
                <TranslatedText>{data.slogan}</TranslatedText>
              </p>
              <p className={pageHeroDescription}>
                <TranslatedText>{data.description}</TranslatedText>
              </p>
            </PageHero>
          ),
        }}
      />
      <div
        hidden={!!previewSection && !previewDetails}
        data-cms-preview-block={previewDetails ? "" : undefined}
        className="container mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-16"
      >
        {/* 2-Column Grid (Desktop 12 cols: Left 5 cols, Right 7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {showSidebar && (
            <FadeIn
              direction="right"
              className={showForm ? "lg:col-span-5 order-2 lg:order-1" : "lg:col-span-12"}
            >
              <ContactInfoSection
                info={data.info}
                faqTitle={data.faqTitle}
                faqs={data.faqs}
                showInfo={showInfo}
                showFaq={showFaq}
              />
            </FadeIn>
          )}

          {showForm && (
            <FadeIn
              direction="left"
              className={showSidebar ? "lg:col-span-7 order-1 lg:order-2" : "lg:col-span-12"}
            >
              <Suspense
                fallback={
                  <LoadingStatus label={<UiText>Đang tải biểu mẫu...</UiText>} className="justify-center p-6" />
                }
              >
                <ContactForm formConfig={data.form} />
              </Suspense>
            </FadeIn>
          )}
        </div>
      </div>
    </div>
  );
}
