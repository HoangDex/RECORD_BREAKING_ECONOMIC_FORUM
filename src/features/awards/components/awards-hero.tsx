"use client";

import Link from "@/components/ui/app-link";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { AwardActionLink } from "../types/awards.types";
import { TranslatedText } from "@/features/i18n/client";

interface AwardsHeroProps {
  image?: string;
  title: string;
  englishTitle: string;
  slogan: string;
  philosophy: string;
  actions?: AwardActionLink[];
}

export function AwardsHero({ title, englishTitle, slogan, philosophy, actions, image }: AwardsHeroProps) {
  const primaryAction = actions ? actions[0] : {
    label: "Nộp Hồ Sơ Đề Cử Trực Tuyến",
    href: "/contact?loai=giai-thuong#contact-form",
  };
  const secondaryAction = actions ? actions[1] : {
    label: "Tải Bản Quy Chế Xét Chọn (PDF)",
    href: "#quy-che",
  };

  return (
    <PageHero image={image} contentClassName="space-y-6">
      <div className="space-y-2">
        <h1 className={pageHeroTitle}>
          <TranslatedText>{title}</TranslatedText>
        </h1>
        <p className="text-lg font-medium tracking-wide text-muted-foreground sm:text-xl">{englishTitle}</p>
      </div>

      <div className="space-y-2">
        <p className="font-serif text-xl font-bold text-brand-primary-text italic sm:text-2xl">
          &ldquo;<TranslatedText>{slogan}</TranslatedText>&rdquo;
        </p>
        <p className={pageHeroDescription}>
          <TranslatedText>{philosophy}</TranslatedText>
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {primaryAction && <Link
          href={primaryAction.href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-auto min-h-10 max-w-full gap-2 bg-hef-jade px-4 py-2 whitespace-normal text-primary-foreground hover:bg-hef-jade-dark"
          )}
        >
          <HefIcon name={primaryAction.icon} fallback="Award" size="sm" aria-hidden="true" />
          <TranslatedText>{primaryAction.label}</TranslatedText>
          <HefIcon name="ArrowRight" size="sm" aria-hidden="true" />
        </Link>}
        {secondaryAction && <a
          href={secondaryAction.href}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-auto min-h-10 max-w-full gap-2 border-input bg-card px-4 py-2 whitespace-normal text-brand-primary-text hover:bg-muted hover:text-brand-primary-text"
          )}
        >
          <HefIcon name={secondaryAction.icon} fallback="Download" size="sm" aria-hidden="true" />
          <TranslatedText>{secondaryAction.label}</TranslatedText>
        </a>}
      </div>
    </PageHero>
  );
}
