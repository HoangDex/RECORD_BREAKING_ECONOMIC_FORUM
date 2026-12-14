export const videoUploadLimit = 50 * 1024 * 1024;
export const videoFormats = { "video/mp4": "mp4", "video/webm": "webm" } as const;
export const videoAccept = Object.keys(videoFormats).join(",");

export function isVideoFormat(type: string): type is keyof typeof videoFormats {
  return Object.hasOwn(videoFormats, type);
}

export type VideoUploadAuthorization = {
  uploadUrl: string;
  deliveryPrefix: string;
  fields: Record<string, string>;
};
