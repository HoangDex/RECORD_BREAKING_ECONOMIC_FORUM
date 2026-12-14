import { createHash, randomUUID } from "node:crypto";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { getCloudinaryCredentials } from "@/features/media/cloudinary";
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
  const { cloud, key, secret } = credentials;

  const signedFields = {
    allowed_formats: videoFormats[details.type],
    overwrite: "false",
    public_id: `hef/news/${randomUUID()}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.entries(signedFields)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([name, value]) => `${name}=${value}`)
    .join("&");
  const signature = createHash("sha256")
    .update(toSign + secret)
    .digest("hex");
  return apiSuccess<VideoUploadAuthorization>(
    {
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloud}/video/upload`,
      deliveryPrefix: `https://res.cloudinary.com/${cloud}/video/upload/`,
      fields: { ...signedFields, api_key: key, signature },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
