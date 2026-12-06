import type { CSSProperties } from "react";
import type { SiteAppearance } from "../types/site-settings.types";
import { defaultSiteAppearance, hexColorPattern, siteFonts } from "./site-appearance";

function rgb(hex: string) {
  return [1, 3, 5].map((position) => Number.parseInt(hex.slice(position, position + 2), 16));
}

function luminance(hex: string) {
  const [red, green, blue] = rgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function colorContrast(first: string, second: string) {
  const firstLuminance = luminance(first);
  const secondLuminance = luminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

function mix(first: string, second: string, weight: number) {
  const target = rgb(second);
  return `#${rgb(first)
    .map((value, index) =>
      Math.round(value * (1 - weight) + target[index] * weight)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

function readableText(background: string, preferred: string) {
  if (colorContrast(background, preferred) >= 4.5) return preferred;
  return colorContrast(background, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
}

function readableBrandText(background: string, preferred: string) {
  if (colorContrast(background, preferred) >= 4.5) return preferred;
  const neutral = readableText(background, "#000000");
  return (
    [0.25, 0.5, 0.75]
      .map((weight) => mix(preferred, neutral, weight))
      .find((tint) => colorContrast(background, tint) >= 4.5) ?? neutral
  );
}

export function getSiteAppearanceStyle(appearance: SiteAppearance): CSSProperties {
  const defaults = defaultSiteAppearance;
  const color = (
    key: "primaryColor" | "accentColor" | "backgroundColor" | "surfaceColor" | "textColor"
  ) => (hexColorPattern.test(appearance[key]) ? appearance[key].toLowerCase() : defaults[key]);
  const primary = color("primaryColor");
  const accent = color("accentColor");
  const background = color("backgroundColor");
  const surface = color("surfaceColor");
  const text = color("textColor");
  const primaryChanged = primary !== defaults.primaryColor;
  const accentChanged = accent !== defaults.accentColor;
  const surfacesChanged =
    background !== defaults.backgroundColor || surface !== defaults.surfaceColor;
  const textChanged = text !== defaults.textColor;
  const surfaceTint = (fallback: string, weight: number) =>
    surfacesChanged ? mix(background, text, weight) : fallback;
  const mutedText = (fallback: string, weight: number) =>
    textChanged || surfacesChanged ? mix(text, background, weight) : fallback;
  const dark = primaryChanged ? mix(primary, "#000000", 0.35) : "#1f2a80";
  const deep = primaryChanged ? mix(primary, "#000000", 0.72) : "#1f2a80";
  const heroBase = primaryChanged ? primary : defaults.accentColor;
  const heroStart = colorContrast(heroBase, "#ffffff") >= 4.5 ? heroBase : mix(heroBase, "#000000", 0.55);
  const accentLight = accentChanged ? mix(accent, "#ffffff", 0.42) : "#cceefb";
  const highlight = accentChanged ? mix(accent, "#ffffff", 0.28) : "#43b7ee";

  return {
    "--primary": primary,
    "--primary-foreground": readableText(primary, "#ffffff"),
    "--secondary": accent,
    "--secondary-foreground": readableText(accent, text),
    "--accent": accent,
    "--accent-foreground": accentChanged ? readableText(accent, text) : "#ffffff",
    "--background": background,
    "--foreground": text,
    "--card": surface,
    "--card-foreground": text,
    "--popover": surface,
    "--popover-foreground": text,
    "--ring": primary,
    "--muted": surfaceTint("#cceefb", 0.09),
    "--muted-foreground": mutedText("#405b6c", 0.28),
    "--border": surfaceTint("#b9e1f2", 0.14),
    "--input": mix(accent, highlight, 0.55),
    "--hef-jade": primary,
    "--hef-jade-dark": dark,
    "--hef-jade-light": primaryChanged ? mix(primary, "#ffffff", 0.17) : defaults.accentColor,
    "--hef-gold": accent,
    "--hef-ivory": surfaceTint("#f8fdff", 0.04),
    "--hef-charcoal": text,
    "--brand-primary-text": readableBrandText(surface, primary),
    "--brand-on-jade-dark": readableText(deep, "#ffffff"),
    "--brand-deep": deep,
    "--brand-hero-start": heroStart,
    "--brand-hero-middle": primaryChanged ? mix(heroStart, "#000000", 0.28) : defaults.primaryColor,
    "--brand-hero-tint": accentChanged ? accentLight : "#43b7ee",
    "--brand-highlight": highlight,
    "--brand-accent-light": accentLight,
    "--brand-on-accent-light": readableText(accentLight, text),
    "--brand-accent-soft": accentChanged ? mix(accent, "#ffffff", 0.69) : defaults.backgroundColor,
    "--brand-accent-dark": accentChanged ? mix(accent, "#000000", 0.25) : defaults.primaryColor,
    "--brand-accent-ink": accentChanged ? mix(accent, "#000000", 0.4) : "#1f2a80",
    "--brand-soft": surfacesChanged ? mix(surface, background, 0.28) : "#f8fdff",
    "--brand-footer": surfaceTint("#cceefb", 0.07),
    "--brand-divider": surfaceTint("#b9e1f2", 0.14),
    "--brand-header-divider": surfaceTint("#b9e1f2", 0.12),
    "--brand-subtle-text": mutedText("#405b6c", 0.34),
    "--brand-support-text": mutedText("#405b6c", 0.32),
    "--brand-detail-text": mutedText("#405b6c", 0.33),
    "--brand-caption": mutedText("#405b6c", 0.38),
    "--site-body-font": siteFonts[appearance.bodyFont].family,
    "--site-heading-font": siteFonts[appearance.headingFont].family,
  } as CSSProperties;
}
