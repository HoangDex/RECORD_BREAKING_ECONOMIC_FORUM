/**
 * LAYER 4: SERVICE CHO MODULE LIÊN HỆ
 */

import type { PagePropsMap } from "@/features/pages/types/page.types";
import { contactRepository } from "../repositories/contact.repository";
import { contactRequestSchema } from "../schemas/contact.schema";
import { randomBytes } from "node:crypto";
import { contactInboxRepository } from "../repositories/contact-inbox.repository";
import type { ContactPageData, IContactService } from "../types/contact.types";

export class ContactService implements IContactService {
  async getContactPageData(props?: PagePropsMap): Promise<ContactPageData> {
    return contactRepository.getContactPageData(props);
  }

  async submitContact(data: unknown): Promise<{
    success: boolean;
    message: string;
    trackingCode?: string;
  }> {
    const parsed = contactRequestSchema.safeParse(data);
    if (!parsed.success) {
      const err = parsed.error.issues[0]?.message || "Thông tin không hợp lệ";
      return { success: false, message: err };
    }

    const trackingCode = `HEF-REQ-${randomBytes(8).toString("hex").toUpperCase()}`;
    try {
      await contactInboxRepository.create(parsed.data, trackingCode, parsed.data.requestType ?? parsed.data.type ?? "");
      return {
        success: true,
        message: "Yêu cầu của Quý vị đã được ghi nhận vào hệ thống tiếp nhận chính thức.",
        trackingCode,
      };
    } catch {
      return { success: false, message: "Hệ thống chưa lưu được yêu cầu. Vui lòng thử lại sau." };
    }
  }

  getInbox() {
    return contactInboxRepository.list();
  }

  markProcessed(id: string) {
    return contactInboxRepository.markProcessed(id);
  }
}

export const contactService = new ContactService();
