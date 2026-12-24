import { documentSizeLabel, documentUploadLimit, isDocumentFormat } from "./document-upload";
import { postUpload } from "./post-upload";

export async function uploadCmsDocument(file: File, signal?: AbortSignal, onProgress?: (percent: number) => void) {
  const format = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  if (!file.size || !isDocumentFormat(format)) throw new Error("Hãy chọn tài liệu PDF hoặc DOCX.");
  if (file.size > documentUploadLimit) throw new Error("Tài liệu phải nhỏ hơn hoặc bằng 50 MB.");

  const authorization = await fetch("/api/admin/media/documents/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ format, size: file.size }),
    signal,
  });
  const result = await authorization.json().catch(() => null) as {
    error?: string;
    data?: { uploadUrl: string; deliveryPrefix: string; fields: Record<string, string> };
  } | null;
  if (!authorization.ok || !result?.data) throw new Error(result?.error || "Chưa chuẩn bị được lượt tải tài liệu.");

  const { uploadUrl, deliveryPrefix, fields } = result.data;
  const body = new FormData();
  for (const [name, value] of Object.entries(fields)) body.set(name, value);
  body.set("file", file);

  const { ok, data: uploaded } = await postUpload<{ secure_url?: string; resource_type?: string; public_id?: string }>(uploadUrl, body, signal, onProgress);
  const url = uploaded?.secure_url;
  if (!ok || uploaded?.resource_type !== "raw" || uploaded?.public_id !== fields.public_id ||
      typeof url !== "string" || !url.startsWith(deliveryPrefix) || !url.endsWith(`/${fields.public_id}`)) {
    throw new Error("Chưa tải được tài liệu. Kiểm tra dung lượng và thử lại.");
  }

  const filename = file.name.slice(0, -(format.length + 1)).normalize("NFD").replace(/\p{Diacritic}/gu, "")
    .replace(/[đĐ]/g, "d").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 100);
  return {
    href: `${deliveryPrefix}fl_attachment:${filename || "tai-lieu"}/${url.slice(deliveryPrefix.length)}`,
    badge: format.toUpperCase(),
    subBadge: documentSizeLabel(file.size),
  };
}
