import type { MasterDataSpeaker } from "@/features/pages/types/master-data.types";
import { fallbackPersons } from "./about-fallback.data";
import type { PersonnelRoles, PersonnelSection } from "./personnel-roles";
import { personnelLeadTitles } from "./personnel-roles";
import type { PeopleRoster, Person } from "../types/about.types";

export function rosterAssignments(roster: PeopleRoster): PersonnelRoles {
  return {
    leaderId: roster.lead?.id ?? null,
    leaderTitle: roster.leadTitle,
    groups: roster.groups.map(({ id, title, people }) => ({ id, title, memberIds: people.map(({ id }) => id) })),
  };
}

export function resolvePeopleRoster(
  roles: PersonnelRoles,
  section: PersonnelSection,
  catalog: MasterDataSpeaker[],
): PeopleRoster {
  const fallbacks = fallbackPersons.filter((person) =>
    person.isApproved && (section === "council" ? person.councilRole : person.executiveRole)
  );
  const namedFallbacks = new Map(fallbacks.map((person) => [person.fullName.toLocaleLowerCase("vi"), person]));
  const choices = new Map<string, Person>(fallbacks.map((person) => [person.id, person]));

  for (const profile of catalog) {
    const original = namedFallbacks.get(profile.name.toLocaleLowerCase("vi"));
    const person: Person = {
      ...original,
      id: profile.id,
      fullName: profile.name,
      academicTitle: profile.degree || original?.academicTitle || "",
      positionTitle: profile.title,
      organization: profile.organization,
      expertiseField: original?.expertiseField ?? "",
      avatarUrl: profile.avatarUrl,
      altText: profile.name,
      bio: profile.bio ?? "",
      papers: original?.papers ?? [],
      isApproved: true,
      order: original?.order ?? 0,
      updatedAt: original?.updatedAt ?? "",
    };
    choices.set(profile.id, person);
    choices.set(profile.slug, person);
    choices.set("spk_" + profile.id, person);
    choices.set("exec_" + profile.id, person);
    if (original) choices.set(original.id, person);
  }

  const assigned = new Set<string>();
  function getPerson(id: string | null, title: string, lead = false) {
    const person = id ? choices.get(id) : undefined;
    if (!person || assigned.has(person.id)) return undefined;
    assigned.add(person.id);
    return {
      ...person,
      ...(section === "council"
        ? { councilRole: lead ? "PRESIDENT" as const : "COUNCIL_MEMBER" as const }
        : { executiveRole: lead ? "HEAD" as const : "MEMBER" as const }),
      positionTitle: person.positionTitle || title,
    };
  }

  const leadTitle = roles.leaderTitle ?? personnelLeadTitles[section];
  return {
    lead: getPerson(roles.leaderId, leadTitle, true),
    leadTitle,
    groups: roles.groups.map(({ id, title, memberIds }) => ({
      id,
      title,
      people: memberIds.flatMap((memberId) => {
        const person = getPerson(memberId, title);
        return person ? [person] : [];
      }),
    })),
  };
}
