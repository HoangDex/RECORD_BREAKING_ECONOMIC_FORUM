export function imagePreviewSource(value: string) {
  if (/^\/(?!\/)[^\\\s]*$/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password) return value;
  } catch {
    // Editors may pass an incomplete address while typing.
  }
  return undefined;
}
