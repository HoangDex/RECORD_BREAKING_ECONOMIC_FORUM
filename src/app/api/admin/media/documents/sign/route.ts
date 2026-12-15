import { randomUUID } from "node:crypto";
import { z } from "zod";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { cloudinaryUploadFields, getCloudinaryCredentials } from "@/features/media/cloudinary";
import { documentFormats, documentUploadLimit } from "@/features/media/document-upload";
import { apiError, apiSuccess } from "@/lib/api-response";

export const runtime = "nodejs";

const documentSchema = z.object({
  format: z.enum(documentFormats),
  size: z.number().int().positive(),
});

export async function POST(request: Request) {
  const denied = await cmsApiAccess();
  if (denied) return denied;

  const input = documentSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return apiError("Hãy chọn tài liệu PDF hoặc DOCX.", 415);
  const { format, size } = input.data;
  if (size > documentUploadLimit) return apiError("Tài liệu phải nhỏ hơn hoặc bằng 50 MB.", 413);

  const credentials = getCloudinaryCredentials();
  if (!credentials) return apiError("Chưa kết nối kho tài liệu Cloudinary cho website.", 503);

  const publicId = `hef/documents/${randomUUID()}.${format}`;
  const fields = cloudinaryUploadFields(credentials, {
    allowed_formats: format,
    overwrite: "false",
    public_id: publicId,
  });
  return apiSuccess({
    uploadUrl: `https://api.cloudinary.com/v1_1/${credentials.cloud}/raw/upload`,
    deliveryPrefix: `https://res.cloudinary.com/${credentials.cloud}/raw/upload/`,
    fields,
  }, { headers: { "Cache-Control": "no-store" } });
}
