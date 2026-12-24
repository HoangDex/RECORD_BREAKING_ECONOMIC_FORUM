import { prisma } from "@/lib/prisma";

const revisionId = "public-content-revision";

export async function readPublicContentRevision() {
  const row = await prisma.siteSetting.findUnique({ where: { id: revisionId }, select: { updatedAt: true } });
  return row?.updatedAt.getTime() ?? 0;
}

export async function markPublicContentChanged() {
  try {
    await prisma.siteSetting.upsert({
      where: { id: revisionId },
      create: { id: revisionId, data: {} },
      update: { data: {} },
    });
  } catch {
    // The content has already been saved. Its cache still needs to be invalidated.
    console.warn("Could not record the website content revision.");
  }
}
