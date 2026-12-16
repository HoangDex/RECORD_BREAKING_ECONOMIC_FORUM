"use client";

import type { PeopleRoster, Person } from "../types/about.types";
import { PeopleSection } from "./people-section";

interface ExecutiveSectionProps {
  roster: PeopleRoster;
  onOpenPersonModal: (person: Person) => void;
  showFullViewLink?: boolean;
}

export function ExecutiveSection({ roster, onOpenPersonModal, showFullViewLink = true }: ExecutiveSectionProps) {
  return (
    <PeopleSection
      id="executive"
      title="Ban Điều Hành"
      className="border-b bg-background/40"
      {...roster}
      onOpenPersonModal={onOpenPersonModal}
      fullView={showFullViewLink ? { href: "/about/executive", label: "Xem toàn bộ Ban Điều hành" } : undefined}
    />
  );
}
