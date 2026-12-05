export const siteFonts = {
  "be-vietnam-pro": {
    label: "Be Vietnam Pro",
    family: 'var(--font-hef-sans), "Be Vietnam Pro", Arial, sans-serif',
  },
  playfair: {
    label: "Playfair Display",
    family: 'var(--font-hef-serif), "Playfair Display", Georgia, serif',
  },
  system: { label: "Kiểu chữ hệ điều hành", family: "system-ui, sans-serif" },
  arial: { label: "Arial", family: "Arial, sans-serif" },
  georgia: { label: "Georgia", family: 'Georgia, "Times New Roman", serif' },
};

export const siteFontKeys = ["be-vietnam-pro", "playfair", "system", "arial", "georgia"] as const;
export const hexColorPattern = /^#[0-9a-f]{6}$/i;

export const defaultSiteAppearance = {
  primaryColor: "#0d4838",
  accentColor: "#c29b57",
  backgroundColor: "#f7f5ee",
  surfaceColor: "#ffffff",
  textColor: "#132a24",
  bodyFont: "be-vietnam-pro",
  headingFont: "playfair",
} as const;
