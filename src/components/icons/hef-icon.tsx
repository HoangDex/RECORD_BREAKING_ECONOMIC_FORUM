/**
 * BỘ ICON COMPONENT SYSTEM CHO DỰ ÁN HERITAGE ECONOMY FORUM (HEF)
 * Đóng gói thư viện Icon, hỗ trợ phân loại màu nhận diện (Đỏ son, Vàng đồng, Đen than)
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
  jade: "text-[#0D4838]",
  crimson: "text-[#0D4838]",
  gold: "text-[#C29B57]",
  charcoal: "text-[#292929] dark:text-[#F5EFE5]",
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
