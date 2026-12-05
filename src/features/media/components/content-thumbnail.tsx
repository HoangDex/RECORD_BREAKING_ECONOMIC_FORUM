"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { imagePreviewSource } from "../image-preview-source";

export function ContentThumbnail({ url, className, contain = false, sizes = "96px", alt = "" }: {
  url?: string | null;
  className?: string;
  contain?: boolean;
  sizes?: string;
  alt?: string;
}) {
  const source = imagePreviewSource(url ?? "");
  const [failed, setFailed] = useState<string>();

  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted text-muted-foreground", className)}>
      {source && source !== failed ? (
        <Image src={source} alt={alt} fill sizes={sizes} unoptimized className={contain ? "object-contain p-1.5" : "object-cover"} onError={() => setFailed(source)} />
      ) : (
        <ImageIcon className="size-4 opacity-60" aria-hidden />
      )}
    </span>
  );
}
