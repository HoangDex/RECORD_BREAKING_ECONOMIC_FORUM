import type { StandardApiResponse } from "@/lib/api-response";
import { isVideoFormat, videoUploadLimit, type VideoUploadAuthorization } from "./video-upload";

export async function uploadCmsVideo(file: File, signal?: AbortSignal): Promise<string> {
  if (!isVideoFormat(file.type) || !file.size) throw new Error("Hãy chọn video MP4 hoặc WebM.");
  if (file.size > videoUploadLimit) throw new Error("Video phải nhỏ hơn hoặc bằng 50 MB.");

  const authorization = await fetch("/api/admin/media/videos/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: file.type, size: file.size }),
    signal,
  });
  const result: StandardApiResponse<VideoUploadAuthorization> | null = await authorization
    .json()
    .catch(() => null);
  if (!authorization.ok || !result?.data) {
    throw new Error(result?.error || "Chưa chuẩn bị được lượt tải video. Hãy thử lại.");
  }

  const { uploadUrl, fields, deliveryPrefix } = result.data;
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.set(name, value);
  body.set("file", file);

  const response = await fetch(uploadUrl, { method: "POST", body, signal });
  const uploaded = await response.json().catch(() => null);
  const url = uploaded?.secure_url;
  if (
    !response.ok ||
    uploaded?.resource_type !== "video" ||
    typeof url !== "string" ||
    !url.startsWith(deliveryPrefix)
  ) {
    throw new Error("Chưa tải được video. Kiểm tra định dạng, dung lượng và thử lại.");
  }
  return url;
}
