import type { ComponentProps } from "react";
import { HomeOrganizerLogos } from "@/features/home/components/partners-slider-section";

type PartnersSectionProps = ComponentProps<typeof HomeOrganizerLogos>;

export function PartnersSection({ partners }: PartnersSectionProps) {
  return (
    <section
      id="partners"
      className="py-12 sm:py-16 bg-card border-t border-brand-divider scroll-mt-28"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <HomeOrganizerLogos partners={partners} />
      </div>
    </section>
  );
}
