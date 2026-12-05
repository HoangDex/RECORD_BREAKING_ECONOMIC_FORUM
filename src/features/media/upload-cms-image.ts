import { imageUploadLimit, isImageFormat } from "./image-upload";

export async function uploadCmsImage(file: File, signal?: AbortSignal): Promise<string> {
  if (!isImageFormat(file.type) || !file.size) throw new Error("Hãy chọn ảnh JPG, PNG, WebP hoặc GIF.");
  if (file.size > imageUploadLimit) throw new Error("Ảnh phải nhỏ hơn hoặc bằng 4 MB.");

  const body = new FormData();
  body.set("image", file);
  const response = await fetch("/api/admin/media/images", { method: "POST", body, signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || typeof result?.data?.url !== "string") {
    throw new Error(result?.error || "Chưa tải được ảnh. Hãy thử lại.");
  }
  return result.data.url;
}
