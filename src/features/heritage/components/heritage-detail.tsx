import Image from "next/image";
import Link from "@/components/ui/app-link";
import type { ReactNode } from "react";
import { PageHero, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon, type IconName } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { HeritageProject } from "../types/heritage.types";

interface HeritageDetailProps {
  project: HeritageProject;
}

export function HeritageDetail({ project }: HeritageDetailProps) {
  const { economicMetrics } = project;
  const cover = project.imageUrl?.trim();
  const gallery = [
    ...new Set(
      (project.gallery ?? [])
        .filter((url) => typeof url === "string")
        .map((url) => url.trim())
        .filter(Boolean)
    ),
  ];
  const featuredPhoto = gallery.find((url) => url !== cover) ?? cover;
  const remainingPhotos = gallery.filter((url) => url !== featuredPhoto);
  const information = [
    {
      label: "Địa điểm",
      icon: "MapPin",
      value: <TranslatedText>{project.location}</TranslatedText>,
    },
    {
      label: "Loại hình dự án",
      icon: "Layers",
      value: <TranslatedText>{project.category}</TranslatedText>,
    },
    {
      label: "Tình trạng dự án",
      icon: "Activity",
      value: <TranslatedText>{project.status}</TranslatedText>,
    },
    {
      label: "Doanh thu ước tính",
      icon: "TrendingUp",
      value: <TranslatedText>{economicMetrics.annualRevenue}</TranslatedText>,
    },
    {
      label: "Việc làm tạo lập",
      icon: "Users",
      value: (
        <>
          +{economicMetrics.jobsCreated}
          <UiText> lao động</UiText>
        </>
      ),
    },
    {
      label: "Quỹ tái thiết di sản",
      icon: "ShieldCheck",
      value: <TranslatedText>{economicMetrics.conservationFundShare}</TranslatedText>,
    },
  ] satisfies { label: string; icon: IconName; value: ReactNode }[];

  return (
    <>
      <PageHero image={cover || featuredPhoto} contentClassName="space-y-4">
        <Link
          href="/projects"
          className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-brand-primary-text hover:underline"
        >
          <HefIcon name="ArrowLeft" size="xs" aria-hidden="true" />
          <UiText>Quay lại danh mục dự án kinh tế</UiText>
        </Link>
        <h1 className={pageHeroTitle}>
          <TranslatedText>{project.name}</TranslatedText>
        </h1>
      </PageHero>

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-10 sm:px-8 lg:grid-cols-[minmax(17rem,1fr)_minmax(0,2.2fr)] lg:gap-9 lg:py-14">
        <aside
          aria-labelledby="project-information"
          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
        >
          <h2
            id="project-information"
            className="bg-hef-jade px-5 py-4 font-serif text-lg font-bold text-primary-foreground sm:px-6 sm:text-xl"
          >
            <UiText>Thông tin dự án</UiText>
          </h2>
          <dl className="divide-y divide-border/75">
            {information.map(({ label, icon, value }) => (
              <div
                key={label}
                className="relative grid min-h-20 content-center gap-1 py-4 pr-5 pl-19 sm:pr-6 sm:pl-20"
              >
                <dt className="text-xs font-medium text-brand-subtle-text">
                  <span className="absolute top-1/2 left-5 flex size-10 -translate-y-1/2 items-center justify-center rounded-xl bg-hef-jade/8 text-brand-primary-text sm:left-6">
                    <HefIcon name={icon} size="sm" aria-hidden="true" />
                  </span>
                  <UiText>{label}</UiText>
                </dt>
                <dd className="min-w-0 text-sm leading-snug font-semibold wrap-break-word text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </aside>

        <article
          aria-labelledby="project-overview"
          className="min-w-0 space-y-7 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7 lg:p-8"
        >
          <header className="space-y-3">
            <h2
              id="project-overview"
              className="font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl"
            >
              <UiText>Tổng quan dự án</UiText>
            </h2>
            <p className="text-base leading-relaxed wrap-break-word whitespace-pre-line text-muted-foreground">
              <TranslatedText>{project.description}</TranslatedText>
            </p>
          </header>

          {featuredPhoto && (
            <figure className="relative aspect-16/10 overflow-hidden rounded-xl bg-hef-ivory">
              <Image
                src={featuredPhoto}
                alt={project.name}
                fill
                sizes="(min-width: 1280px) 800px, (min-width: 1024px) 65vw, 100vw"
                unoptimized={!featuredPhoto.startsWith("/")}
                className="object-cover"
              />
            </figure>
          )}

          {project.highlights.length > 0 && (
            <section className="space-y-3 border-t border-border/70 pt-5">
              <h3 className="font-serif text-xl leading-snug font-bold text-brand-primary-text">
                <UiText>Điểm Cốt Lõi Của Mô Hình & Tác Động Cộng Đồng</UiText>
              </h3>
              <ul className="space-y-3">
                {project.highlights.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground"
                  >
                    <HefIcon
                      name="CircleCheck"
                      size="sm"
                      variant="jade"
                      className="mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <TranslatedText>{item}</TranslatedText>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {remainingPhotos.length > 0 && (
            <section className="space-y-3 border-t border-border/70 pt-5">
              <h3 className="font-serif text-xl leading-snug font-bold text-brand-primary-text">
                <UiText>Hình Ảnh Thực Tế & Không Gian Di Sản</UiText>
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {remainingPhotos.map((url) => (
                  <li
                    key={url}
                    className="relative aspect-4/3 overflow-hidden rounded-xl bg-hef-ivory"
                  >
                    <Image
                      src={url}
                      alt={project.name}
                      fill
                      sizes="(min-width: 1280px) 400px, (min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                      unoptimized={!url.startsWith("/")}
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hef-gold/40 bg-hef-jade p-4 text-primary-foreground sm:p-5">
            <div className="min-w-0 flex-1 basis-52 space-y-1">
              <h3 className="font-serif text-lg font-bold">
                <UiText>Quan tâm và muốn kết nối với mô hình này?</UiText>
              </h3>
              <p className="text-sm leading-relaxed text-white/85">
                <TranslatedText>
                  Đăng ký hợp tác công tư (PPP), tư vấn chuyên môn hoặc trao đổi kinh nghiệm bảo tồn
                  di sản.
                </TranslatedText>
              </p>
            </div>
            <Link
              href="/contact?loai=hop-tac#contact-form"
              className={cn(
                buttonVariants({ size: "lg" }),
                "min-h-11 bg-brand-accent-light px-4 font-bold text-brand-on-accent-light hover:bg-brand-accent-soft"
              )}
            >
              <UiText>Đăng ký Kết nối</UiText>
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
