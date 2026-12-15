import Image from "next/image";
import Link from "@/components/ui/app-link";
import { HefIcon } from "@/components/icons";
import type { ArticleAdvertisement } from "../data/news-advertisements";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import styles from "./news-sidebar-ads.module.css";

const adSizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 32vw";
const linkClass =
  "group relative flex min-w-0 overflow-hidden rounded-2xl border border-border focus-visible:ring-2 focus-visible:ring-hef-jade focus-visible:ring-offset-2 focus-visible:outline-none";
const imageClass =
  "object-cover transition-transform duration-300 motion-safe:group-hover:scale-105";

export function NewsSidebarAds({ promotions, sticky = false }: { promotions: ArticleAdvertisement[]; sticky?: boolean }) {
  if (!promotions.some(({ visible }) => visible)) return null;
  return (
    <section aria-label="Quảng cáo" className={cn("flex min-w-0 flex-col gap-2", sticky && styles.rail)}>
      <h3 className="shrink-0 px-1 text-xs font-semibold tracking-wider text-brand-support-text uppercase">
        <UiText>Quảng cáo</UiText>
      </h3>
      <div className={cn(styles.cards, "grid min-h-0 content-start gap-3 sm:grid-cols-2 lg:grid-cols-1")}>
        {promotions.map((item) => item.visible && <PromotionCard key={item.id} item={item} />)}
      </div>
    </section>
  );
}

function PromotionCard({ item }: { item: ArticleAdvertisement }) {
  switch (item.layout) {
    case "cover":
      return (
          <Link
            href={item.href}
            prefetch={false}
            className={cn(linkClass, "min-h-44 items-end bg-hef-jade p-4 text-primary-foreground")}
          >
            {item.imageUrl && <Image
              src={item.imageUrl}
              unoptimized={!item.imageUrl.startsWith("/")}
              alt=""
              fill
              sizes={adSizes}
              className={imageClass}
            />}
            <span className="absolute inset-0 bg-linear-to-t from-brand-deep/95 via-brand-deep/55 to-transparent" />
            <span className="relative flex w-full items-end justify-between gap-3">
              <span className="font-serif text-lg leading-tight font-bold">
                <TranslatedText>{item.title}</TranslatedText>
              </span>
              <HefIcon
                name="ArrowUpRight"
                size="sm"
                className="shrink-0 text-brand-accent-light"
                aria-hidden="true"
              />
            </span>
          </Link>
      );
    case "split":
      return (
          <Link
            href={item.href}
            prefetch={false}
            className={cn(linkClass, "min-h-28 items-stretch bg-card text-brand-primary-text")}
          >
            <span className="relative w-2/5 shrink-0 overflow-hidden bg-muted">
              {item.imageUrl && <Image
                src={item.imageUrl}
                unoptimized={!item.imageUrl.startsWith("/")}
                alt=""
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 13vw"
                className={imageClass}
              />}
            </span>
            <span className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2">
              <span className="text-sm leading-snug font-bold">
                <TranslatedText>{item.title}</TranslatedText>
              </span>
              <HefIcon name="ArrowRight" size="xs" className="shrink-0" aria-hidden="true" />
            </span>
          </Link>
      );
    case "poster":
      return (
          <Link
            href={item.href}
            prefetch={false}
            className={cn(linkClass, "min-h-48 flex-col bg-hef-ivory text-brand-primary-text")}
          >
            <span className="relative min-h-0 flex-1 overflow-hidden">
              {item.imageUrl && <Image
                src={item.imageUrl}
                unoptimized={!item.imageUrl.startsWith("/")}
                alt=""
                fill
                sizes={adSizes}
                className="object-contain transition-transform duration-300 motion-safe:group-hover:scale-105"
              />}
            </span>
            <span className="flex items-center justify-between gap-2 border-t border-border bg-card px-4 py-3 text-sm font-bold">
              <TranslatedText>{item.title}</TranslatedText>
              <HefIcon name="ArrowUpRight" size="sm" className="shrink-0" aria-hidden="true" />
            </span>
          </Link>
      );
    case "callout":
      return (
          <Link
            href={item.href}
            prefetch={false}
            className={cn(
              linkClass,
              "min-h-40 items-stretch border-hef-gold/50 bg-hef-jade-dark text-white"
            )}
          >
            <span className="flex w-3/5 min-w-0 flex-col justify-center gap-2 p-4">
              <HefIcon name="Award" size="md" className="text-brand-accent-light" aria-hidden="true" />
              <span className="font-serif text-base leading-tight font-bold">
                <TranslatedText>{item.title}</TranslatedText>
              </span>
            </span>
            <span className="relative min-w-0 flex-1 overflow-hidden">
              {item.imageUrl && <Image
                src={item.imageUrl}
                unoptimized={!item.imageUrl.startsWith("/")}
                alt=""
                fill
                sizes="(max-width: 640px) 40vw, (max-width: 1024px) 20vw, 13vw"
                className={imageClass}
              />}
            </span>
          </Link>
      );
  }
}
