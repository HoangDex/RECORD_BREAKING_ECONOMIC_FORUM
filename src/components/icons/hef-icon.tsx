/**
 * BỘ ICON COMPONENT SYSTEM CHO DỰ ÁN HERITAGE ECONOMY FORUM (HEF)
 * Đóng gói thư viện icon và ánh xạ màu nhận diện của giao diện.
 */

import React from "react";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";

export type IconName = keyof typeof LucideIcons;

export interface HefIconProps extends Omit<React.SVGProps<SVGSVGElement>, "name"> {
  name?: string | null;
  fallback?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | number;
  variant?: "jade" | "crimson" | "gold" | "charcoal" | "muted" | "current";
  className?: string;
}

const sizeMap = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
};

const variantColorMap = {
  jade: "text-brand-primary-text",
  crimson: "text-brand-primary-text",
  gold: "text-hef-gold",
  charcoal: "text-hef-charcoal dark:text-brand-paper",
  muted: "text-muted-foreground",
  current: "currentColor",
};

const iconsByName: Record<string, LucideIcons.LucideIcon | undefined> = Object.assign(Object.create(null), Object.fromEntries(
  Object.entries(LucideIcons).flatMap(([name, icon]) => {
    if (typeof icon === "object" && icon !== null && "$$typeof" in icon && "render" in icon && typeof icon.render === "function") {
      return [[name, icon as unknown as LucideIcons.LucideIcon]];
    }
    return [];
  }),
));

export const HefIcon: React.FC<HefIconProps> = ({
  name,
  fallback = "CircleHelp",
  size = "md",
  variant = "current",
  className,
  ...props
}) => {
  const IconComponent = iconsByName[name ?? ""] ?? iconsByName[fallback] ?? LucideIcons.CircleHelp;
  const numericSize = typeof size === "number" ? size : sizeMap[size];
  const colorClass = variantColorMap[variant] || "";

  return <IconComponent size={numericSize} className={cn(colorClass, className)} {...props} />;
};
