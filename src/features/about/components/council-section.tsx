"use client";

import { defaultCouncilTitle } from "../data/council-copy";
import { personnelLeadTitles } from "../data/personnel-roles";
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
      leadTitle={personnelLeadTitles.council}
      {...roster}
      onOpenPersonModal={onOpenPersonModal}
      fullView={showFullViewLink ? { href: "/about/council", label: "Xem toàn bộ Hội đồng" } : undefined}
    />
  );
}
