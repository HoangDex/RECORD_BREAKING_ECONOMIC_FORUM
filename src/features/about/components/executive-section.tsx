"use client";

import type { ExecutiveDepartment, Person } from "../types/about.types";
import { PeopleSection } from "./people-section";

interface ExecutiveSectionProps {
  head?: Person;
  advisor?: Person;
  deputies: Person[];
  departments: ExecutiveDepartment[];
  onOpenPersonModal: (person: Person) => void;
  showFullViewLink?: boolean;
}

export function ExecutiveSection({
  head,
  advisor,
  deputies,
  departments,
  onOpenPersonModal,
  showFullViewLink = true,
}: ExecutiveSectionProps) {
  const staff = departments.flatMap(({ members }) => members);

  return (
    <PeopleSection
      id="executive"
      title="Ban Điều Hành"
      className="border-b bg-background/40"
      lead={head}
      leadTitle="Trưởng Ban Điều Hành"
      groups={[
        { title: "Các Phó Trưởng ban Điều hành", people: deputies },
        {
          title: advisor ? "Cố vấn và Nhân sự chuyên trách" : "Nhân sự chuyên trách",
          people: advisor ? [advisor, ...staff] : staff,
        },
      ]}
      onOpenPersonModal={onOpenPersonModal}
      fullView={
        showFullViewLink
          ? { href: "/about/executive", label: "Xem toàn bộ Ban Điều hành" }
          : undefined
      }
    />
  );
}
