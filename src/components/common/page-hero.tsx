import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const defaultImage = "/videos/ninh-binh-intro.webp";
const defaultVideo = "/videos/ninh-binh-intro.mp4";

export const pageHeroTitle =
  "mx-auto max-w-5xl text-balance font-serif text-3xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl";

export const pageHeroDescription =
  "mx-auto max-w-3xl text-pretty text-sm leading-relaxed sm:text-lg";

interface PageHeroProps {
  children: ReactNode;
  image?: string;
  video?: string;
  light?: boolean;
  className?: string;
  contentClassName?: string;
}

export function PageHero({
  children,
  image,
  video,
  light = false,
  className,
  contentClassName,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative isolate flex min-h-96 w-full items-center justify-center overflow-hidden bg-hef-jade-dark px-4 py-12 text-center text-white sm:min-h-120 sm:px-8 sm:py-16 print:min-h-0 print:bg-white print:py-4 print:text-black",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[url('/videos/ninh-binh-intro.webp')] bg-cover bg-center print:hidden"
      >
        {image && image !== defaultImage && (
          <Image
            src={image}
            alt=""
            fill
            sizes="100vw"
            fetchPriority="high"
            unoptimized={!image.startsWith("/")}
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
            poster={image || defaultImage}
            className="absolute inset-0 size-full object-cover motion-reduce:hidden"
          >
            <source src={video} />
            {video !== defaultVideo && <source src={defaultVideo} type="video/mp4" />}
          </video>
        )}
        <div
          className={cn(
            "absolute inset-0",
            light
              ? "bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(247,245,238,0.34)_100%)]"
              : "bg-linear-to-b from-brand-deep/65 via-brand-deep/75 to-brand-deep/85"
          )}
        />
      </div>
      <div className={cn("mx-auto w-full max-w-6xl", contentClassName)}>{children}</div>
    </section>
  );
}
