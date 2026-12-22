import { FadeIn } from "@/components/animations";
import { PartnerLogoCard } from "@/components/common/partner-logo-card";
import { TranslatedText } from "@/features/i18n/client";
import type { VisibleLogoGroup } from "./partner-logo-groups";

export function LogoGroupsSection({
  groups,
  anchor = "doi-tac",
}: {
  groups: VisibleLogoGroup[];
  anchor?: string;
}) {
  if (!groups.length) return null;
  return (
    <section
      id={anchor}
      className="scroll-mt-24 border-y border-brand-divider/60 bg-card py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 sm:space-y-10 sm:px-6 lg:px-8">
        {groups.map(({ id, title, logos }) => (
          <FadeIn
            key={id}
            direction="up"
            className="space-y-5 text-center not-first:border-t not-first:border-brand-divider/50 not-first:pt-8 sm:not-first:pt-10"
          >
            <h3 className="text-xs font-bold tracking-widest text-brand-caption uppercase sm:text-sm">
              <TranslatedText>{title}</TranslatedText>
            </h3>
            <ul className="flex flex-wrap items-center justify-center gap-y-4">
              {logos.map((logo) => (
                <li
                  key={logo.id}
                  className={id === "organizers"
                    ? "flex w-1/2 max-w-48 justify-center px-3 sm:w-1/4 lg:w-1/6"
                    : "flex w-1/3 max-w-40 justify-center px-2 sm:w-1/5 sm:px-3 lg:w-1/8"}
                >
                  <PartnerLogoCard partner={logo} size={id === "organizers" ? "large" : "default"} />
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
