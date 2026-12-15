"use client";

import { useId, useState } from "react";
import { HefIcon } from "@/components/icons";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { AwardProcessStep } from "../types/awards.types";

interface AwardsProcessSectionProps {
  title?: string;
  description?: string;
  steps: AwardProcessStep[];
}

export function AwardsProcessSection({ title, description, steps }: AwardsProcessSectionProps) {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const uid = useId();
  const orderedSteps = [...steps].sort((first, second) => first.step - second.step);
  const active = orderedSteps.find((step) => step.step === activeStep);
  const desktopPanelId = `${uid}-process-detail`;

  return (
    <section id="quy-trinh" className="scroll-mt-24 py-12 sm:py-16">
      <div className="container mx-auto max-w-7xl space-y-5 px-4 sm:px-8">
        <header className="space-y-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            <TranslatedText>{title || "Quy trình xét chọn"}</TranslatedText>
          </h2>
          {description && (
            <details className="max-w-3xl text-sm text-brand-subtle-text">
              <summary className="w-fit cursor-pointer font-semibold text-brand-primary-text hover:underline">
                <UiText>Giới thiệu quy trình</UiText>
              </summary>
              <p className="mt-2 leading-relaxed">
                <TranslatedText>{description}</TranslatedText>
              </p>
            </details>
          )}
        </header>

        <div className="space-y-4 rounded-2xl border border-brand-divider bg-brand-soft p-4 sm:p-6">
          <ol className="grid gap-3 lg:auto-cols-fr lg:grid-flow-col lg:grid-rows-[repeat(4,auto)] lg:gap-x-0 lg:gap-y-1">
            {orderedSteps.map((step) => {
              const isActive = step.step === activeStep;
              const mobilePanelId = `${uid}-step-${step.step}-detail`;

              return (
                <li key={step.step} className="group relative min-w-0 lg:row-span-4 lg:grid lg:grid-rows-subgrid">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-8 left-5 top-5 w-px bg-hef-gold group-last:hidden lg:-right-1/2 lg:bottom-auto lg:left-1/2 lg:h-px lg:w-auto"
                  >
                    <HefIcon
                      name="ChevronRight"
                      size="xs"
                      variant="gold"
                      className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 bg-brand-soft lg:block"
                    />
                  </span>
                  <button
                    type="button"
                    aria-expanded={isActive}
                    aria-controls={isActive ? `${mobilePanelId} ${desktopPanelId}` : undefined}
                    disabled={!step.description}
                    onClick={() => setActiveStep(isActive ? null : step.step)}
                    className="relative flex w-full cursor-pointer items-start gap-3 rounded-lg text-left focus-visible:ring-2 focus-visible:ring-hef-jade focus-visible:outline-none disabled:cursor-default lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:justify-items-center lg:gap-1 lg:px-1.5 lg:text-center"
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors lg:row-start-1 lg:mb-1.5",
                        isActive
                          ? "border-hef-gold bg-brand-accent-light text-foreground"
                          : "border-hef-jade bg-hef-jade text-primary-foreground"
                      )}
                    >
                      {step.step}
                    </span>
                    <span
                      className={cn(
                        "flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 lg:row-span-3 lg:row-start-2 lg:grid lg:min-h-0 lg:w-full lg:grid-rows-subgrid lg:justify-items-center lg:gap-1 lg:border-0 lg:px-1 lg:py-0",
                        isActive
                          ? "border-hef-gold/50 bg-hef-ivory"
                          : "border-transparent hover:bg-hef-ivory"
                      )}
                    >
                      <span className="min-w-0 space-y-1 lg:contents lg:space-y-0">
                        <span className="block text-sm leading-snug font-bold wrap-break-word text-foreground lg:row-start-1 lg:self-start">
                          <TranslatedText>{step.title}</TranslatedText>
                        </span>
                        {step.timeframe && (
                          <span className="block text-xs leading-snug wrap-break-word text-brand-subtle-text lg:row-start-2 lg:self-start">
                            <TranslatedText>{step.timeframe}</TranslatedText>
                          </span>
                        )}
                      </span>
                      {step.description && (
                        <HefIcon
                          name="ChevronDown"
                          size="xs"
                          variant="jade"
                          className={cn("shrink-0 transition-transform lg:row-start-3 lg:self-start", isActive && "rotate-180")}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </button>
                  {isActive && (
                    <div
                      id={mobilePanelId}
                      className="relative mt-2 ml-[3.25rem] rounded-lg border border-brand-divider bg-card px-3 py-2.5 text-sm leading-relaxed text-brand-subtle-text lg:hidden"
                    >
                      <TranslatedText>{step.description}</TranslatedText>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          {active && (
            <div
              id={desktopPanelId}
              className="mx-auto hidden max-w-3xl space-y-1 rounded-xl border border-brand-divider bg-card px-5 py-4 lg:block"
            >
              <h3 className="text-sm font-bold text-brand-primary-text">
                <TranslatedText>{active.title}</TranslatedText>
              </h3>
              <p className="text-sm leading-relaxed text-brand-subtle-text">
                <TranslatedText>{active.description}</TranslatedText>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
