"use client";

import React, { useState } from "react";
import { CouncilSection } from "@/features/about/components/council-section";
import { PersonDetailDialog } from "@/features/about/components/person-detail-dialog";
import type { PeopleRoster, Person } from "@/features/about/types/about.types";

interface CouncilDedicatedViewProps {
  title?: string;
  roster: PeopleRoster;
}

export function CouncilDedicatedView({
  title,
  roster,
}: CouncilDedicatedViewProps) {
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpen = (person: Person) => {
    setSelectedPerson(person);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setSelectedPerson(null);
    setIsModalOpen(false);
  };

  return (
    <div className="py-8">
      <CouncilSection
        title={title}
        roster={roster}
        onOpenPersonModal={handleOpen}
        showFullViewLink={false}
      />
      <PersonDetailDialog person={selectedPerson} isOpen={isModalOpen} onClose={handleClose} />
    </div>
  );
}
