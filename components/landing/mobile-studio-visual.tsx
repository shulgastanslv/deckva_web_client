"use client";

import { PhoneFrame } from "@/components/studio/ui/phone-frame";
import { cn } from "@/lib/utils";

/** Native size of `/landing/mobile-editor.webp`. */
const SHOT = { width: 400, height: 874 } as const;

/** Phone frame with a real mobile-editor screenshot. */
export function MobileStudioVisual({
  className,
  alt,
}: {
  className?: string;
  alt: string;
}) {
  return (
    <div
      className={cn("relative mx-auto w-full", className)}
      role="img"
      aria-label={alt}
    >
      <PhoneFrame
        size="fluid"
        bleed={2}
        className="drop-shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
      >
        {/* Bottom inset keeps the dock above the bezel curve */}
        <div className="h-full w-full overflow-hidden pb-[3%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/landing/mobile-editor.webp"
            alt=""
            width={SHOT.width}
            height={SHOT.height}
            className="h-full w-full object-cover object-top"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </div>
      </PhoneFrame>
    </div>
  );
}
