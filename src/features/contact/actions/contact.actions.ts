"use server";

import { revalidatePath } from "next/cache";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { z } from "zod";
import { contactService } from "../services/contact.service";

export async function submitContactAction(input: unknown) {
  return contactService.submitContact(input);
}

export async function markContactProcessedAction(form: FormData) {
  if ((await getCmsUser())?.role !== "ADMIN") return;
  const id = z.string().cuid().safeParse(form.get("id"));
  if (!id.success) return;
  await contactService.markProcessed(id.data);
  revalidatePath("/admin/inbox");
}
