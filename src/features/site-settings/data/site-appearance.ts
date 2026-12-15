import type { SiteAppearance } from "../types/site-settings.types";

export const siteFonts = {
  "be-vietnam-pro": {
    label: "Be Vietnam Pro",
    family: 'var(--font-hef-sans), "Be Vietnam Pro", Arial, sans-serif',
  },
  system: { label: "Kiểu chữ hệ điều hành", family: "system-ui, sans-serif" },
  arial: { label: "Arial", family: "Arial, sans-serif" },
  georgia: { label: "Georgia", family: "Georgia, serif" },
  custom: { label: "Font thương hiệu (WOFF2)", family: '"REF Custom", var(--font-hef-sans), Arial, sans-serif' },
};

export const siteFontKeys = ["be-vietnam-pro", "system", "arial", "georgia", "custom"] as const;
export const hexColorPattern = /^#[0-9a-f]{6}$/i;

export const defaultSiteAppearance = {
  primaryColor: "#123f98",
  accentColor: "#006ca7",
  backgroundColor: "#ffffff",
  surfaceColor: "#ffffff",
  textColor: "#102b43",
  bodyFont: "be-vietnam-pro",
  headingFont: "be-vietnam-pro",
  customFontUrl: "",
} as const;

const previousDefaultPalettes = [
  {
    primaryColor: "#123f98",
    accentColor: "#006ca7",
    backgroundColor: "#f5f9fc",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#123f98",
    accentColor: "#006ca7",
    backgroundColor: "#effaff",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#2d38ab",
    accentColor: "#006ca7",
    backgroundColor: "#effaff",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#063651",
    accentColor: "#006ca7",
    backgroundColor: "#effaff",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#07527d",
    accentColor: "#006ca7",
    backgroundColor: "#effaff",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#0a4696",
    accentColor: "#006ca7",
    backgroundColor: "#effaff",
    surfaceColor: "#ffffff",
    textColor: "#102b43",
  },
  {
    primaryColor: "#2e458c",
    accentColor: "#4261a3",
    backgroundColor: "#f3f7fd",
    surfaceColor: "#ffffff",
    textColor: "#000000",
  },
  {
    primaryColor: "#3921a4",
    accentColor: "#6854c0",
    backgroundColor: "#f9f8ff",
    surfaceColor: "#ffffff",
    textColor: "#211943",
  },
  {
    primaryColor: "#0d4838",
    accentColor: "#c29b57",
    backgroundColor: "#f7f5ee",
    surfaceColor: "#ffffff",
    textColor: "#132a24",
  },
] as const;

const colorFields = ["primaryColor", "accentColor", "backgroundColor", "surfaceColor", "textColor"] as const;

export function updateDefaultPalette(appearance: SiteAppearance): SiteAppearance {
  const usesPreviousDefaults = previousDefaultPalettes.some((palette) =>
    colorFields.every((field) => appearance[field] === palette[field])
  );
  return usesPreviousDefaults
    ? { ...defaultSiteAppearance, bodyFont: appearance.bodyFont, headingFont: appearance.headingFont }
    : appearance;
}

export const defaultLogoScale = 100;
export const logoScaleRange = { min: 75, max: 200, step: 5 };
