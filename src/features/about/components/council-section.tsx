"use client";

import type { Person } from "../types/about.types";
import { PeopleSection } from "./people-section";

interface CouncilSectionProps {
  president?: Person;
  vicePresidents: Person[];
  councilMembers: Person[];
  scientificAdvisors: Person[];
  onOpenPersonModal: (person: Person) => void;
  showFullViewLink?: boolean;
}

export function CouncilSection({
  president,
  vicePresidents,
  councilMembers,
  scientificAdvisors,
  onOpenPersonModal,
  showFullViewLink = true,
}: CouncilSectionProps) {
  return (
    <PeopleSection
      id="council"
      title="Hội Đồng Diễn Đàn"
      className="border-y bg-background/60"
      lead={president}
      leadTitle="Chủ Tịch Hội Đồng"
      groups={[
        { title: "Các Phó Chủ tịch Hội đồng", people: vicePresidents },
        {
          title:
            scientificAdvisors.length > 0 ? "Ủy viên và Cố vấn Hội đồng" : "Các Ủy viên Hội đồng",
          people: [...councilMembers, ...scientificAdvisors],
        },
      ]}
      onOpenPersonModal={onOpenPersonModal}
      fullView={
        showFullViewLink ? { href: "/about/council", label: "Xem toàn bộ Hội đồng" } : undefined
      }
    />
  );
}
