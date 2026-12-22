// Cảnh Ninh Bình của Glowplug Media, Pexels 31659059.
export const defaultIntroMedia = {
  videoUrl: "/videos/ninh-binh-intro.mp4",
  imageUrl: "/videos/ninh-binh-intro.webp",
} as const;

export const introMediaTypes = ["video", "image"] as const;
export type IntroMediaType = typeof introMediaTypes[number];
