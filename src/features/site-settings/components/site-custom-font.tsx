import { customFontUrlSchema } from "../schemas/site-settings.schema";
import type { SiteAppearance } from "../types/site-settings.types";

export function SiteCustomFont({ appearance, preview }: { appearance: SiteAppearance; preview?: boolean }) {
  const font = customFontUrlSchema.safeParse(appearance.customFontUrl).data;
  if (!font || ![appearance.bodyFont, appearance.headingFont].includes("custom")) return null;

  const family = preview ? "REF Custom Preview" : "REF Custom";
  const rule = '@font-face{font-family:"' + family + '";src:url(' + JSON.stringify(font) +
    ') format("woff2");font-display:swap}';
  return <style>{rule}</style>;
}
