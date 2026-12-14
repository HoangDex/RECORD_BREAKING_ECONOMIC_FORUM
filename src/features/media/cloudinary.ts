export function getCloudinaryCredentials() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloud || !/^[a-zA-Z0-9_-]+$/.test(cloud) || !key || !secret) return null;
  return { cloud, key, secret };
}
