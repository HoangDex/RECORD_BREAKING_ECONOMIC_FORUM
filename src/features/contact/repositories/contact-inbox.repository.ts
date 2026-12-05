import { prisma } from "@/lib/prisma";
import type { ContactRequestInput } from "../schemas/contact.schema";

export const contactInboxRepository = {
  create(input: ContactRequestInput, trackingCode: string, requestType: string) {
    return prisma.contactSubmission.create({
      data: {
        trackingCode,
        requestType,
        fullName: input.fullName,
        organization: input.organization,
        position: input.position ?? input.title,
        email: input.email,
        phone: input.phone,
        message: input.message,
      },
      select: { trackingCode: true },
    });
  },

  list() {
    return prisma.contactSubmission.findMany({ orderBy: { receivedAt: "desc" }, take: 100 });
  },

  async markProcessed(id: string): Promise<void> {
    await prisma.contactSubmission.updateMany({
      where: { id, processedAt: null },
      data: { processedAt: new Date() },
    });
  },
};
