"use client";

import Image from "next/image";
import Link from "@/components/ui/app-link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { UiText, TranslatedText, usePersonNames } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { PeopleRoster, Person } from "../types/about.types";
import styles from "./people-section.module.css";

interface PeopleSectionProps extends PeopleRoster {
  id: string;
  title: string;
  onOpenPersonModal: (person: Person) => void;
  fullView?: { href: string; label: string };
  className: string;
}

function PersonCard({
  person,
  onOpen,
  featured = false,
}: {
  person: Person;
  onOpen: (person: Person) => void;
  featured?: boolean;
}) {
  const { personName, portraitAlt } = usePersonNames();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => onOpen(person)}
      className={cn(
        "flex h-full w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl border p-3 text-left sm:gap-4 sm:p-4 lg:gap-5 transition-colors hover:border-hef-gold hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-hef-jade focus-visible:ring-offset-2 focus-visible:outline-none",
        featured ? "border-hef-gold/65 bg-brand-soft" : "border-brand-divider bg-card"
      )}
    >
      <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg bg-background sm:w-20 lg:w-[5.5rem]">
        <Image
          src={person.avatarUrl}
          alt={portraitAlt(person.fullName, person.altText || person.fullName)}
          fill
          sizes="(min-width: 1024px) 88px, (min-width: 640px) 80px, 64px"
          className="object-cover"
        />
      </span>
      <span className="min-w-0 space-y-1">
        <span className="block text-base leading-snug font-bold wrap-break-word text-brand-primary-text sm:text-lg">
          {personName(person.fullName)}
        </span>
        <span className="block text-sm leading-snug wrap-break-word text-muted-foreground">
          <TranslatedText>{person.positionTitle}</TranslatedText>
        </span>
      </span>
    </button>
  );
}

export function PeopleSection({
  id,
  title,
  lead,
  leadTitle,
  groups,
  onOpenPersonModal,
  fullView,
  className,
}: PeopleSectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-28 border-brand-divider py-10 sm:py-14", className)}>
      <div className="mx-auto w-full max-w-[1840px] space-y-6 px-4 sm:px-8 lg:px-12 xl:px-16 2xl:max-w-[1920px] 2xl:px-24">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-divider pb-4">
          <h2 className="font-serif text-2xl font-bold text-brand-primary-text sm:text-4xl">
            <TranslatedText>{title}</TranslatedText>
          </h2>
          {fullView && (
            <Link
              href={fullView.href}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-2 border-hef-jade text-brand-primary-text hover:bg-hef-jade/10"
              )}
            >
              <UiText>{fullView.label}</UiText>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <div className="mx-auto max-w-7xl space-y-8">
          {lead && <div className="mx-auto w-full max-w-[26rem] space-y-3">
            <h3 className="text-center text-base font-semibold text-brand-primary-text">
              <TranslatedText>{leadTitle}</TranslatedText>
            </h3>
            <PersonCard person={lead} onOpen={onOpenPersonModal} featured />
          </div>}
          {groups
            .filter(({ people }) => people.length > 0)
            .map(({ id, title, people }) => (
              <div key={id} className={cn("space-y-3", styles.group)}>
                <h3 className="text-center text-base font-semibold text-brand-primary-text">
                  <TranslatedText>{title}</TranslatedText>
                </h3>
                <ul className={styles.cards}>
                  {people.map((person) => (
                    <li key={person.id} className="min-w-0">
                      <PersonCard person={person} onOpen={onOpenPersonModal} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
