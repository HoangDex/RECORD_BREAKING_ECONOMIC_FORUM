import { TranslatedText } from "@/features/i18n/client";
interface SectionHeadingProps {
  badge?: string;
  title: string;
  description?: string;
  centered?: boolean;
}

export function SectionHeading({
  badge,
  title,
  description,
  centered = false,
}: SectionHeadingProps) {
  return (
    <div className={`space-y-2 mb-8 ${centered ? "text-center mx-auto max-w-2xl" : ""}`}>
      {badge && (
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-brand-on-accent-light bg-brand-accent-light px-2.5 py-1 rounded-full">
          <TranslatedText>{badge}</TranslatedText>
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-brand-primary-text dark:text-foreground">
        <TranslatedText>{title}</TranslatedText>
      </h2>
      {description && (
        <p className="text-sm sm:text-base text-muted-foreground">
          <TranslatedText>{description}</TranslatedText>
        </p>
      )}
    </div>
  );
}
