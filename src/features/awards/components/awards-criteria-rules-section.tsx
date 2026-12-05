import { HefIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import type { AwardCriteria, AwardActionLink } from "../types/awards.types";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { AWARDS_RULES_SUMMARY_URL } from "../data/awards-content.data";

interface AwardsCriteriaRulesSectionProps {
  title?: string;
  description?: string;
  action?: AwardActionLink;
  criteriaList: AwardCriteria[];
}

export function AwardsCriteriaRulesSection({
  title,
  description,
  action,
  criteriaList,
}: AwardsCriteriaRulesSectionProps) {
  const isSummary = action?.href === AWARDS_RULES_SUMMARY_URL;
  const isLocal = action?.href.startsWith("/");

  return (
    <section id="quy-che" className="py-14 bg-card/70 border-y border-brand-divider scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-8 max-w-7xl space-y-8">
        <div className="space-y-3">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-hef-charcoal tracking-tight">
            <TranslatedText>{title || ""}</TranslatedText>
          </h2>
          <p className="text-brand-subtle-text max-w-2xl text-base">
            <TranslatedText>{description || ""}</TranslatedText>
          </p>
        </div>

        {action && (
          <div
            id="tai-quy-che"
            className="flex scroll-mt-24 flex-col gap-4 rounded-2xl border border-hef-gold/50 bg-hef-jade p-5 text-primary-foreground shadow-sm sm:p-6 md:flex-row md:items-center md:justify-between"
          >
            <div className="flex items-start gap-3 sm:items-center">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-accent-light/15">
                <HefIcon name="FileText" size="md" variant="gold" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="text-lg font-bold">
                  <UiText>Quy chế xét chọn</UiText>
                </h3>
                <p className="max-w-xl text-sm leading-relaxed text-white/85">
                  {isSummary ? (
                    <UiText>Bản tham khảo về tiêu chí và minh chứng cần chuẩn bị.</UiText>
                  ) : (
                    <TranslatedText>{action.label}</TranslatedText>
                  )}
                </p>
              </div>
            </div>
            <a
              href={action.href}
              download={isLocal || undefined}
              target={isLocal ? undefined : "_blank"}
              rel={isLocal ? undefined : "noopener noreferrer"}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-accent-light px-5 py-3 text-center text-base font-bold text-brand-on-accent-light transition-colors hover:bg-brand-accent-soft focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none md:w-auto md:shrink-0"
            >
              <HefIcon name="Download" size="sm" aria-hidden="true" />
              <UiText>{isSummary ? "Tải bản tóm tắt (PDF)" : "Tải quy chế (PDF)"}</UiText>
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {criteriaList.map((crit) => (
            <div
              key={crit.id}
              className="p-5 sm:p-6 bg-card rounded-2xl border border-brand-divider shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-hef-charcoal leading-snug">
                  <TranslatedText>{crit.title}</TranslatedText>
                </h3>
                <Badge className="bg-hef-jade text-primary-foreground font-bold text-sm px-3 py-1">
                  {crit.weightPercent ?? 25}%
                </Badge>
              </div>

              <p className="text-sm text-brand-subtle-text leading-relaxed">
                <TranslatedText>{crit.description}</TranslatedText>
              </p>

              <div className="pt-3 border-t border-brand-divider/60 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-primary-text block">
                  <UiText>Yêu cầu hồ sơ minh chứng:</UiText>
                </span>
                <ul className="space-y-1.5">
                  {(crit.evidenceRequirements || []).map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-hef-charcoal">
                      <HefIcon
                        name="CircleCheck"
                        size="xs"
                        variant="gold"
                        className="mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        <TranslatedText>{req}</TranslatedText>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
