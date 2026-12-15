export const documentUploadLimit = 50 * 1024 * 1024;
export const documentFormats = ["pdf", "docx"] as const;
export const documentAccept = ".pdf,.docx";

export function isDocumentFormat(value: string): value is typeof documentFormats[number] {
  return documentFormats.some((format) => format === value);
}

export function documentSizeLabel(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
