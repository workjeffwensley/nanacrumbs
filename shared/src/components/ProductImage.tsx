"use client";

import { useState } from "react";
import { cn } from "../utils";

/**
 * Image with a warm, grain-textured placeholder and graceful fallback.
 * Uses a plain <img> so remote bakery photography works without build-time
 * image optimisation (important for Vercel preview + offline demo mode).
 */
export function ProductImage({
  src,
  alt,
  className,
  imgClassName,
  emoji = "🥖",
  priority = false,
}: {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  emoji?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-parchment", className)}>
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,#f6e3c6,#e3c9a3_55%,#c9a274)] text-5xl transition-opacity duration-500",
          loaded && !failed ? "opacity-0" : "opacity-100",
        )}
      >
        <span className="animate-[float_7s_ease-in-out_infinite]">{emoji}</span>
      </div>
      {!failed && src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "relative h-full w-full object-cover transition-[opacity,transform] duration-700",
            loaded ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
