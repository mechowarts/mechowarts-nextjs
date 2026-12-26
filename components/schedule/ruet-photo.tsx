"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Where pictures from RUET are. `next.config.ts` allows the same places. */
export const isRuetPhoto = (src: string) =>
  /^https:\/\/www\.(mte\.)?ruet\.ac\.bd\/public\/storage\/profile\//.test(src);

/**
 * A picture from the RUET website, up to 2 MB there and a few KB here. It loads
 * when it comes into view, and `children` is shown until then.
 */
export default function RuetPhoto({
  src,
  size,
  children,
}: {
  src: string;
  /** About how big it is drawn, in pixels. */
  size: number;
  children: ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  // The free plan makes only so many pictures small. The big one is still
  // better than none.
  const [original, setOriginal] = useState(false);
  return (
    <>
      {!loaded && children}
      <Image
        key={String(original)}
        src={src}
        alt=""
        width={size}
        height={size}
        unoptimized={original}
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setOriginal(true)}
        className={cn(
          "absolute inset-0 size-full rounded-full object-cover object-top",
          !loaded && "opacity-0",
        )}
      />
    </>
  );
}
