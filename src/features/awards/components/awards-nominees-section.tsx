"use client";

import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { HefIcon } from "@/components/icons";
import { PersonName, TranslatedText, UiText } from "@/features/i18n/client";
import type { AwardNominee, AwardsNominees } from "../types/awards.types";
import { AwardsProfileDialog, AwardsProfileTrigger } from "./awards-profile-dialog";

function NomineeName({ nominee }: { nominee: AwardNominee }) {
  return nominee.badge === "Cá nhân" ? (
    <PersonName>{nominee.title}</PersonName>
  ) : (
    <TranslatedText>{nominee.title}</TranslatedText>
  );
}

export function AwardsNomineesSection({
  title,
  description,
  isIllustrative,
  cards,
}: AwardsNominees) {
  if (cards.length === 0) return null;

  return (
    <Dialog.Root<AwardNominee>>
      {({ payload: selected }) => (
        <>
          <section
            id="de-cu"
            className="scroll-mt-24 border-t border-brand-divider bg-background py-12 sm:py-16"
          >
            <div className="container mx-auto max-w-7xl space-y-6 px-4 sm:px-8">
              <header className="space-y-2">
                <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  <TranslatedText>{title}</TranslatedText>
                </h2>
                {description && (
                  <p className="max-w-2xl text-sm leading-relaxed text-brand-subtle-text sm:text-base">
                    <TranslatedText>{description}</TranslatedText>
                  </p>
                )}
                {isIllustrative && (
                  <p className="text-sm text-brand-subtle-text">
                    <UiText>
                      Danh sách minh họa. Hồ sơ đề cử chính thức sẽ được cập nhật sau.
                    </UiText>
                  </p>
                )}
              </header>

              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((nominee, index) => (
                  <li
                    key={`${nominee.title}-${index}`}
                    className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-brand-divider bg-card shadow-xs transition-colors hover:border-hef-gold"
                  >
                    <div className="relative aspect-16/10 overflow-hidden bg-muted">
                      {nominee.imageUrl && <Image
                        src={nominee.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 288px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                        unoptimized={!nominee.imageUrl.startsWith("/")}
                        className="object-cover object-[center_35%]"
                      />}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                      <div className="space-y-2">
                        <span className="inline-flex rounded-full bg-hef-jade/10 px-2.5 py-1 text-xs font-semibold text-brand-primary-text">
                          <UiText>{nominee.badge}</UiText>
                        </span>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="min-w-0 text-base leading-snug font-bold wrap-break-word text-foreground sm:text-lg">
                            <NomineeName nominee={nominee} />
                          </h3>
                          <HefIcon
                            name="ArrowUpRight"
                            size="sm"
                            variant="jade"
                            className="mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-sm leading-relaxed wrap-break-word text-brand-subtle-text">
                          <TranslatedText>{nominee.description}</TranslatedText>
                        </p>
                      </div>
                      <div className="mt-auto flex items-start gap-2 border-t border-brand-divider/65 pt-3">
                        <HefIcon
                          name="Award"
                          size="sm"
                          variant="gold"
                          className="mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-xs text-brand-subtle-text">
                            <UiText>Hạng mục đề cử</UiText>
                          </p>
                          <p className="text-sm font-semibold wrap-break-word text-brand-primary-text">
                            <TranslatedText>{nominee.subtitle}</TranslatedText>
                          </p>
                        </div>
                      </div>
                    </div>
                    <AwardsProfileTrigger
                      payload={nominee}
                      name={<NomineeName nominee={nominee} />}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
          {selected && (
            <AwardsProfileDialog
              title={<NomineeName nominee={selected} />}
              badge={<UiText>{selected.badge}</UiText>}
              imageUrl={selected.imageUrl}
              portrait={selected.badge === "Cá nhân"}
            >
              <Dialog.Description className="text-sm leading-relaxed text-brand-subtle-text">
                <TranslatedText>{selected.description}</TranslatedText>
              </Dialog.Description>
              <div className="rounded-xl border border-brand-divider bg-card px-4 py-3 text-sm">
                <p className="text-xs text-brand-subtle-text">
                  <UiText>Hạng mục đề cử</UiText>
                </p>
                <p className="mt-1 leading-relaxed font-semibold text-brand-primary-text">
                  <TranslatedText>{selected.subtitle}</TranslatedText>
                </p>
              </div>
              {isIllustrative && (
                <p className="text-xs leading-relaxed text-brand-subtle-text">
                  <UiText>Danh sách minh họa. Hồ sơ đề cử chính thức sẽ được cập nhật sau.</UiText>
                </p>
              )}
            </AwardsProfileDialog>
          )}
        </>
      )}
    </Dialog.Root>
  );
}
