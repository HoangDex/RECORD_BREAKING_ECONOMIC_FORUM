export function isRichNewsContent(value: string) {
  return /^\s*<(?:[a-z][\w-]*(?:[\s/>])|!--|!doctype\b)/i.test(value);
}
