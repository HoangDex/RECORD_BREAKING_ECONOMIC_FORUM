import { randomUUID } from "node:crypto";
import { cmsApiAccess } from "@/features/auth/services/cms-session";
import { imageFormats, imageUploadLimit, isImageFormat } from "@/features/media/image-upload";
import { apiError, apiSuccess } from "@/lib/api-response";

export const runtime = "nodejs";

function matchesImageFormat(bytes: Buffer, type: keyof typeof imageFormats) {
  switch (type) {
    case "image/jpeg": return bytes.subarray(0, 3).toString("hex") === "ffd8ff";
    case "image/png": return bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    case "image/gif": return /^(GIF87a|GIF89a)$/.test(bytes.toString("ascii", 0, 6));
    case "image/webp": return bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
  }
}

export async function POST(request: Request) {
  const denied = await cmsApiAccess();
  if (denied) return denied;

  if (Number(request.headers.get("content-length")) > imageUploadLimit + 8192) {
    return apiError("Ảnh phải nhỏ hơn hoặc bằng 4 MB.", 413);
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File) || !file.size || !isImageFormat(file.type)) {
    return apiError("Hãy chọn ảnh JPG, PNG, WebP hoặc GIF.", 415);
  }
  if (file.size > imageUploadLimit) return apiError("Ảnh phải nhỏ hơn hoặc bằng 4 MB.", 413);
  if (!matchesImageFormat(Buffer.from(await file.slice(0, 12).arrayBuffer()), file.type)) {
    return apiError("Tệp ảnh không hợp lệ. Hãy chọn một ảnh khác.", 415);
  }

  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud || !/^[a-zA-Z0-9_-]+$/.test(cloud) || !key || !secret) {
    return apiError("Chưa kết nối kho ảnh Cloudinary cho website.", 503);
  }

  const body = new FormData();
  body.set("file", file, `anh.${imageFormats[file.type]}`);
  body.set("public_id", `hef/${randomUUID()}`);
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, {
      method: "POST",
      headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(25_000),
    });
    if (response.ok) {
      const { secure_url: url } = await response.json() as { secure_url?: string };
      if (typeof url === "string" && url.length <= 255 && url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`)) {
        return apiSuccess({ url });
      }
    }
  } catch {
    // The editor retains the current image when storage is unavailable.
  }
  return apiError("Chưa tải được ảnh. Hãy thử lại.", 502);
}
