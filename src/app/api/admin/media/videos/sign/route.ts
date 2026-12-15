import { randomUUID } from "node:crypto";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { cloudinaryUploadFields, getCloudinaryCredentials } from "@/features/media/cloudinary";
import {
  isVideoFormat,
  videoFormats,
  videoUploadLimit,
  type VideoUploadAuthorization,
} from "@/features/media/video-upload";
import { apiError, apiSuccess } from "@/lib/api-response";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const denied = await cmsApiAccess();
  if (denied) return denied;

  const details: unknown = await request.json().catch(() => null);
  if (
    !details ||
    typeof details !== "object" ||
    !("type" in details) ||
    !("size" in details) ||
    typeof details.type !== "string" ||
    !isVideoFormat(details.type) ||
    typeof details.size !== "number" ||
    !Number.isSafeInteger(details.size) ||
    details.size <= 0
  ) {
    return apiError("Hãy chọn video MP4 hoặc WebM.", 415);
  }
  if (details.size > videoUploadLimit) return apiError("Video phải nhỏ hơn hoặc bằng 50 MB.", 413);

  const credentials = getCloudinaryCredentials();
  if (!credentials) return apiError("Chưa kết nối kho video Cloudinary cho website.", 503);
  const { cloud } = credentials;

  const fields = cloudinaryUploadFields(credentials, {
    allowed_formats: videoFormats[details.type],
    overwrite: "false",
    public_id: `hef/news/${randomUUID()}`,
  });
  return apiSuccess<VideoUploadAuthorization>(
    {
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloud}/video/upload`,
      deliveryPrefix: `https://res.cloudinary.com/${cloud}/video/upload/`,
      fields,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
