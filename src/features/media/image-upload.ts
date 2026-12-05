export const imageUploadLimit = 4 * 1024 * 1024;

export const imageFormats = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
} as const;

export const imageAccept = Object.keys(imageFormats).join(",");

export function isImageFormat(type: string): type is keyof typeof imageFormats {
  return Object.hasOwn(imageFormats, type);
}
