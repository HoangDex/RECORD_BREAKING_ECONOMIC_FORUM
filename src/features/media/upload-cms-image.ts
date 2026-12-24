import { imageUploadLimit, isImageFormat } from "./image-upload";
import { postUpload } from "./post-upload";

export async function uploadCmsImage(file: File, signal?: AbortSignal, onProgress?: (percent: number) => void): Promise<string> {
  if (!isImageFormat(file.type) || !file.size) throw new Error("Hãy chọn ảnh JPG, PNG, WebP hoặc GIF.");
  if (file.size > imageUploadLimit) throw new Error("Ảnh phải nhỏ hơn hoặc bằng 4 MB.");

  const body = new FormData();
  body.set("image", file);
  const { ok, data: result } = await postUpload<{ data?: { url?: string }; error?: string }>(
    "/api/admin/media/images", body, signal, onProgress,
  );
  if (!ok || typeof result?.data?.url !== "string") {
    throw new Error(result?.error || "Chưa tải được ảnh. Hãy thử lại.");
  }
  return result.data.url;
}
