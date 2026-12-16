"use client";

import { defaultCouncilTitle } from "../data/council-copy";
import type { PeopleRoster, Person } from "../types/about.types";
import { PeopleSection } from "./people-section";

interface CouncilSectionProps {
  title?: string;
  roster: PeopleRoster;
  onOpenPersonModal: (person: Person) => void;
  showFullViewLink?: boolean;
}

export function CouncilSection({ title, roster, onOpenPersonModal, showFullViewLink = true }: CouncilSectionProps) {
  return (
    <PeopleSection
      id="council"
      title={title?.trim() || defaultCouncilTitle}
      className="border-y bg-background/60"
      {...roster}
      onOpenPersonModal={onOpenPersonModal}
      fullView={showFullViewLink ? { href: "/about/council", label: "Xem toàn bộ Hội đồng" } : undefined}
    />
  );
}
