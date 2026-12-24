import { prisma } from "@/lib/prisma";
import type { CreateForumSessionInput, UpdateForumSessionInput } from "../schemas/forum-session.schema";
import type { ForumSessionRecord } from "../types/forum-session.types";

const speakerIds = { speakers: { select: { id: true }, orderBy: { id: "asc" } } } as const;

function toGuestLinks(ids: string[]) {
  return Array.from(new Set(ids), (id) => ({ id: Number(id) }));
}

export const forumSessionRepository = {
  async list(editionYear?: number): Promise<ForumSessionRecord[]> {
    const sessions = await prisma.forumSession.findMany({
      where: { editionYear },
      orderBy: [{ date: "asc" }, { timeRange: "asc" }, { createdAt: "asc" }],
      include: speakerIds,
    });
    return sessions.map(({ speakers, createdAt, updatedAt, ...session }) => ({
      ...session,
      speakerIds: speakers.map(({ id }) => String(id)),
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    }));
  },

  async create(input: CreateForumSessionInput) {
    const { editionYear, speakerIds, description, ...content } = input;
    return prisma.forumSession.create({
      data: {
        ...content,
        description: description ?? "",
        editionYear: editionYear ? Number(editionYear) : null,
        speakers: { connect: toGuestLinks(speakerIds ?? []) },
      },
    });
  },

  async update(id: string, input: UpdateForumSessionInput) {
    const { editionYear, speakerIds, ...content } = input;
    return prisma.forumSession.update({
      where: { id },
      data: {
        ...content,
        editionYear: editionYear === undefined ? undefined : editionYear ? Number(editionYear) : null,
        speakers: speakerIds ? { set: toGuestLinks(speakerIds) } : undefined,
      },
    });
  },

  async updateSchedule(id: string, year: number, revision: string, date: string, timeRange: string) {
    const result = await prisma.forumSession.updateMany({
      where: { id, editionYear: year, updatedAt: new Date(revision) },
      data: { date, timeRange },
    });
    return result.count > 0;
  },

  async assignUnscheduled(id: string, editionYear: number) {
    const result = await prisma.forumSession.updateMany({
      where: { id, editionYear: null },
      data: { editionYear },
    });
    return result.count > 0;
  },

  async delete(id: string) {
    return (await prisma.forumSession.deleteMany({ where: { id } })).count > 0;
  },
};
