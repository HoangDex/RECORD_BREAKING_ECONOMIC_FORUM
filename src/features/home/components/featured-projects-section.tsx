"use client";

import Image from "next/image";
import Link from "@/components/ui/app-link";
import { HefIcon } from "@/components/icons";
import { InteractiveCard, StaggerContainer, StaggerItem } from "@/components/animations";
import { TranslatedText, UiText } from "@/features/i18n/client";
import type { FeaturedProject } from "../types/home.types";

interface FeaturedProjectsSectionProps {
  projects: FeaturedProject[];
  actionIcon?: string;
}

export function FeaturedProjectsSection({ projects, actionIcon }: FeaturedProjectsSectionProps) {
  return (
    <div className="space-y-7 sm:space-y-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-brand-accent-ink uppercase dark:text-hef-gold">
            <HefIcon name="Landmark" size="xs" aria-hidden="true" />
            <UiText>Mô Hình Thực Tiễn</UiText>
          </span>
          <h2 className="font-serif text-2xl leading-tight font-bold text-brand-primary-text sm:text-3xl dark:text-hef-ivory">
            <UiText>Dự Án Kinh Tế Di Sản Tiêu Biểu</UiText>
          </h2>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-full border border-hef-jade/25 px-4 py-2 text-sm font-semibold text-brand-primary-text transition-colors hover:bg-hef-jade/10 dark:border-hef-gold/40 dark:text-hef-gold"
        >
          <UiText>Khám phá dự án</UiText>
          <HefIcon name={actionIcon} fallback="ArrowRight" size="xs" aria-hidden />
        </Link>
      </div>

      <StaggerContainer className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <StaggerItem key={project.id} className="min-w-0">
            <InteractiveCard className="h-full">
              <Link
                href={`/projects/${project.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-shadow hover:border-hef-gold hover:shadow-md focus-visible:ring-2 focus-visible:ring-hef-jade"
              >
                <div className="relative aspect-video overflow-hidden bg-muted">
                  <Image
                    src={project.thumbnailUrl}
                    alt=""
                    fill
                    sizes="(min-width: 1920px) 560px, (min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-hef-jade px-3 py-1 text-xs font-semibold text-primary-foreground">
                    <HefIcon name="MapPin" size="xs" className="shrink-0" aria-hidden="true" />
                    <TranslatedText>{project.location}</TranslatedText>
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold tracking-wide text-brand-accent-ink uppercase dark:text-hef-gold">
                      <TranslatedText>{project.category}</TranslatedText>
                    </span>
                    <h3 className="font-serif text-xl font-bold text-foreground group-hover:text-brand-primary-text dark:group-hover:text-hef-gold">
                      <TranslatedText>{project.name}</TranslatedText>
                    </h3>
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      <TranslatedText>{project.description}</TranslatedText>
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-brand-primary-text dark:text-hef-gold">
                      <HefIcon name="TrendingUp" size="xs" aria-hidden="true" />
                      <TranslatedText>{project.annualRevenue}</TranslatedText>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <HefIcon name="Users" size="xs" aria-hidden="true" />
                      {project.jobsCreated}
                      <UiText>việc làm</UiText>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <HefIcon name="ShieldCheck" size="xs" aria-hidden="true" />
                      <TranslatedText>{project.conservationShare}</TranslatedText>
                    </span>
                  </div>

                  <span className="flex items-center gap-2 text-sm font-semibold text-brand-primary-text dark:text-hef-gold">
                    <UiText>Chi tiết</UiText>
                    <HefIcon
                      name="ArrowRight"
                      size="xs"
                      className="transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </Link>
            </InteractiveCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  );
}
