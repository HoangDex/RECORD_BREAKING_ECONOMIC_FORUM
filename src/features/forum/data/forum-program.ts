import { z } from "zod";
import { forumSessionItemSchema } from "@/features/pages/schemas/sections/forum-sections.schema";
import type { MasterDataSpeaker } from "@/features/pages/types/master-data.types";
import type { UniversalSectionProps } from "@/features/pages/types/page.types";
import { defaultForumYear } from "./forum-event-details";
import type { Speaker } from "../types/forum-edition.types";
import type { ForumSessionRecord } from "../types/forum-session.types";
import { HEF_2026_EDITION } from "./forum-fallback.data";

const legacySessionsSchema = z.array(forumSessionItemSchema);

export function toForumSpeaker(speaker: MasterDataSpeaker): Speaker {
  return {
    id: speaker.id,
    name: speaker.name,
    degree: speaker.degree || undefined,
    title: speaker.title,
    organization: speaker.organization,
    avatarUrl: speaker.avatarUrl,
    bio: speaker.bio || "",
    sessionTitle: "",
    topicSummary: "",
    slug: speaker.slug,
  };
}

export function getForumSessionAssignments(section?: UniversalSectionProps) {
  const legacy = legacySessionsSchema.safeParse(section?.sessions);
  const cards = section?.cards;
  const sessions =
    legacy.success
      ? legacy.data
      : cards
        ? cards.map((card, index) => {
            const fallback = HEF_2026_EDITION.sessions[index];
            const [time, date] = (card.subtitle ?? "").split("|").map((item) => item.trim());
            return {
              id: card.id ?? `session-${index + 1}`,
              order: index + 1,
              title: card.title ?? fallback?.title ?? "",
              subTitle: card.note ?? fallback?.subTitle ?? "",
              description: card.description ?? fallback?.description ?? "",
              timeRange: time || fallback?.timeRange || "",
              date: date?.replace(/^Ngày\s+/i, "") || fallback?.date || "",
              room: card.subBadge ?? fallback?.room ?? "",
              speakers: [] as Speaker[],
            };
          })
        : HEF_2026_EDITION.sessions.map((session) => ({ ...session, speakers: [] }));

  return sessions.map((session) => {
    const ids =
      section?.speakerIdsBySession?.[session.id] ?? section?.cards?.[session.order - 1]?.ids;
    return {
      session,
      speakerIds: Array.isArray(ids) ? ids : session.speakers.map((speaker) => speaker.id),
    };
  });
}

export function updateLegacyForumSchedule(section: UniversalSectionProps, id: string, date: string, timeRange: string) {
  const legacy = legacySessionsSchema.safeParse(section.sessions);
  if (legacy.success && Array.isArray(section.sessions)) {
    const index = legacy.data.findIndex((session) => session.id === id);
    if (index < 0) return null;
    return {
      sessions: section.sessions.map((session, position) =>
        position === index ? { ...(session as object), date, timeRange } : session),
    };
  }
  if (section.cards) {
    const index = section.cards.findIndex((card, position) => (card.id ?? `session-${position + 1}`) === id);
    if (index < 0) return null;
    return {
      cards: section.cards.map((card, position) =>
        position === index ? { ...card, subtitle: `${timeRange} | Ngày ${date}` } : card),
    };
  }
  const assignments = getForumSessionAssignments(section);
  if (!assignments.some(({ session }) => session.id === id)) return null;
  return {
    sessions: assignments.map(({ session }) => session.id === id ? { ...session, date, timeRange } : session),
  };
}

export function getOrderedForumSessions(
  section: UniversalSectionProps | undefined,
  managed: ForumSessionRecord[],
  year: number,
) {
  const legacy = year === defaultForumYear ? getForumSessionAssignments(section) : [];
  const records = managed.filter((item) => item.editionYear === year);
  const managedIds = new Set(records.map(({ id }) => id));
  const assignments = [
    ...legacy.filter(({ session }) => !managedIds.has(session.id)),
    ...records.map(({ speakerIds, id, title, subTitle, description, date, timeRange, room }) => ({
      speakerIds,
      session: {
        id, title, subTitle, description, timeRange, room,
        date: date.split("-").reverse().join("/"),
        speakers: [] as Speaker[],
      },
    })),
  ];
  const display = section?.sessionDisplayByYear?.[year];
  const legacyIds = year === defaultForumYear ? section?.visibleIds : undefined;
  const byId = new Map(assignments.map((item) => [item.session.id, item]));
  const ids = new Set([...(display?.order ?? legacyIds ?? []), ...byId.keys()]);
  return Array.from(ids).flatMap((id) => {
    const item = byId.get(id);
    const hidden = display ? display.hidden.includes(id) : legacyIds != null && !legacyIds.includes(id);
    return item ? [{ ...item, hidden }] : [];
  });
}

export function buildForumProgram(
  section: UniversalSectionProps | undefined,
  catalog: Speaker[],
  featuredIds: Array<string | number>,
  managedSessions: ForumSessionRecord[] = [],
  speakerVisibility?: string[] | null,
  year = defaultForumYear,
  speakerOrder: string[] = [],
) {
  const assignments = getOrderedForumSessions(section, managedSessions, year);
  const profiles = [
    ...catalog,
    ...assignments.flatMap(({ session }) => session.speakers),
    ...HEF_2026_EDITION.speakers,
  ];
  const byId = new Map<string, Speaker>();
  const bySlug = new Map<string, Speaker>();
  const catalogById = new Map(catalog.map((speaker) => [speaker.id, speaker]));

  for (const speaker of profiles) {
    const slug = speaker.slug.trim().toLowerCase();
    const canonical = bySlug.get(slug) ?? byId.get(speaker.id) ?? speaker;
    if (!byId.has(speaker.id)) byId.set(speaker.id, canonical);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, canonical);
  }

  const resolveSpeaker = (id: string | number) => {
    const key = String(id).trim();
    return (
      catalogById.get(key) ?? byId.get(key) ?? bySlug.get(key.toLowerCase()) ?? byId.get(key.replace(/^spk_(\d+)$/, "$1"))
    );
  };
  const resolveSpeakers = (ids: Array<string | number>) =>
    Array.from(new Set(ids.map(resolveSpeaker).filter((speaker) => speaker !== undefined)));

  const sessionTitles = new Map<string, string[]>();
  const visibleAssignments = assignments.filter(({ hidden }) => !hidden);
  const sessions = visibleAssignments.map(({ session, speakerIds }, index) => {
    const topics = new Map(
      session.speakers.map((speaker) => [resolveSpeaker(speaker.id)?.id, speaker.topicSummary])
    );
    const speakers = resolveSpeakers(speakerIds).map((speaker) => {
      const titles = sessionTitles.get(speaker.id) ?? [];
      sessionTitles.set(speaker.id, [...titles, session.title]);
      return {
        ...speaker,
        sessionTitle: session.title,
        topicSummary: topics.get(speaker.id) || speaker.topicSummary,
      };
    });

    return { ...session, order: index + 1, speakers };
  });
  const selected = resolveSpeakers(featuredIds);
  const speakers = resolveSpeakers(speakerVisibility ?? [
    ...(selected.length ? selected : catalog).map(({ id }) => id),
    ...sessions.flatMap((session) => session.speakers.map(({ id }) => id)),
    ...HEF_2026_EDITION.speakers.map(({ id }) => id),
  ]).map((speaker) => ({
    ...speaker,
    sessionTitle: sessionTitles.get(speaker.id)?.join(" · ") ?? "",
  }));

  const byVisibleId = new Map(speakers.map((speaker) => [speaker.id, speaker]));
  const orderedIds = new Set([...speakerOrder, ...byVisibleId.keys()]);
  return { sessions, speakers: [...orderedIds].flatMap((id) => byVisibleId.get(id) ?? []) };
}
