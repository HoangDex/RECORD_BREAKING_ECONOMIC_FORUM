import { createHash } from "node:crypto";

export function getCloudinaryCredentials() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud || !/^[a-zA-Z0-9_-]+$/.test(cloud) || !key || !secret) return null;
  return { cloud, key, secret };
}

export function cloudinaryUploadFields(
  credentials: NonNullable<ReturnType<typeof getCloudinaryCredentials>>,
  fields: Record<string, string>,
) {
  const signed = { ...fields, timestamp: String(Math.floor(Date.now() / 1000)) };
  const input = Object.entries(signed)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  const signature = createHash("sha256").update(input + credentials.secret).digest("hex");
  return { ...signed, api_key: credentials.key, signature };
}
