import Image from "next/image";
import type { ReactNode } from "react";
import { imagePreviewSource } from "@/features/media/image-preview-source";
import { cn } from "@/lib/utils";

const defaultImage = "/videos/ninh-binh-intro.webp";
const defaultVideo = "/videos/ninh-binh-intro.mp4";

export const pageHeroTitle =
  "mx-auto max-w-5xl text-balance font-serif text-3xl leading-tight font-bold tracking-tight text-brand-primary-text sm:text-5xl lg:text-6xl";

export const pageHeroDescription =
  "mx-auto max-w-3xl text-pretty text-sm leading-relaxed sm:text-lg";

interface PageHeroProps {
  children: ReactNode;
  image?: string;
  video?: string;
  className?: string;
  contentClassName?: string;
}

export function PageHero({
  children,
  image,
  video,
  className,
  contentClassName,
}: PageHeroProps) {
  const imageSrc = imagePreviewSource(image ?? "");
  return (
    <section
      className={cn(
        "relative isolate flex min-h-96 w-full items-center justify-center overflow-hidden bg-background px-4 py-12 text-center text-foreground sm:min-h-120 sm:px-8 sm:py-16 print:min-h-0 print:bg-white print:py-4 print:text-black",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[url('/videos/ninh-binh-intro.webp')] bg-cover bg-center print:hidden"
      >
        {imageSrc && imageSrc !== defaultImage && (
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="100vw"
            fetchPriority="high"
            unoptimized={!imageSrc.startsWith("/")}
            className="object-cover"
          />
        )}
        {video && (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={imageSrc || defaultImage}
            className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          >
            <source src={video} />
            {video !== defaultVideo && <source src={defaultVideo} type="video/mp4" />}
          </video>
        )}
        <div className="absolute inset-0 bg-linear-to-b from-card/93 via-brand-soft/83 to-brand-footer/76" />
      </div>
      <div className={cn("mx-auto w-full max-w-6xl", contentClassName)}>{children}</div>
    </section>
  );
}
