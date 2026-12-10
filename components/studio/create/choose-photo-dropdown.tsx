"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon as ChevronDown } from "@/components/icons/chevron-down";
import { ImagePlusIcon as ImagePlus } from "@/components/icons/image-plus";
import { LoaderIcon as Loader2 } from "@/components/icons/loader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { fileToDataUrl } from "@/lib/image/file-to-data-url";
import {
  readRecentPhotos,
  rememberRecentPhoto,
  resolveRecentPlaceSrc,
  RECENT_PHOTOS_CHANGED,
  type RecentPhoto,
} from "@/lib/canvas/recent-photos";
import { cn } from "@/lib/utils";

type Props = {
  value?: string | null;
  onChange: (src: string) => void;
  disabled?: boolean;
  className?: string;
  /** Trigger label when empty. */
  chooseLabel?: string;
  /** Trigger label when a photo is already set. */
  changeLabel?: string;
  maxEdge?: number;
};

/** Dropdown to upload a photo or pick from recent ones. */
export function ChoosePhotoDropdown({
  value,
  onChange,
  disabled,
  className,
  chooseLabel = "Choose photo",
  changeLabel = "Change photo",
  maxEdge = 2400,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [reading, setReading] = useState(false);
  const [recent, setRecent] = useState<RecentPhoto[]>([]);

  useEffect(() => {
    const sync = () => setRecent(readRecentPhotos().slice(0, 12));
    sync();
    window.addEventListener(RECENT_PHOTOS_CHANGED, sync);
    return () => window.removeEventListener(RECENT_PHOTOS_CHANGED, sync);
  }, []);

  const busy = reading;
  const idle = !disabled && !busy;

  const commit = async (src: string) => {
    const trimmed = src.trim();
    if (!trimmed) return;
    onChange(trimmed);
    void rememberRecentPhoto(trimmed);
    setOpen(false);
  };

  const takeFile = async (files: FileList | File[] | null | undefined) => {
    if (!files || !idle) return;
    const file = Array.from(files).find((f) => f.type.startsWith("image/"));
    if (!file) return;
    setReading(true);
    try {
      const dataUrl = await fileToDataUrl(file, { maxEdge });
      await commit(dataUrl);
    } finally {
      setReading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        // Avoid `display:none` — it breaks the gallery sheet on several mobile browsers.
        className="absolute h-px w-px overflow-hidden border-0 p-0 opacity-0 [clip:rect(0,0,0,0)]"
        tabIndex={-1}
        aria-hidden
        disabled={!idle}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void takeFile(files);
        }}
      />
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            disabled={!idle}
            className={cn("w-full justify-between rounded-md font-normal", className)}
          >
            <span className="inline-flex min-w-0 items-center gap-2">
              {busy ? (
                <Loader2 className="size-4 shrink-0 animate-spin" />
              ) : value ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={value}
                  alt=""
                  className="size-5 shrink-0 rounded-md object-cover"
                />
              ) : (
                <ImagePlus className="size-4 shrink-0 stroke-[1.5]" />
              )}
              <span className="truncate">{value ? changeLabel : chooseLabel}</span>
            </span>
            <ChevronDown className="size-3.5 shrink-0 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="w-[min(22rem,calc(100vw-2rem))] rounded-2xl p-1.5"
        >
          <DropdownMenuItem
            className="cursor-pointer gap-2.5 rounded-md px-2.5 py-2.5 text-[13px] font-normal focus:bg-muted/50"
            onSelect={(event) => {
              // Keep menu mounted until the picker returns (iOS / WebView).
              event.preventDefault();
              const input = inputRef.current;
              if (!input || !idle) return;
              input.value = "";
              input.click();
            }}
          >
            <ImagePlus className="size-4 shrink-0 stroke-[1.5]" />
            Upload from device
          </DropdownMenuItem>

          {recent.length > 0 ? (
            <>
              <DropdownMenuSeparator className="my-1 bg-border/50" />
              <DropdownMenuLabel className="px-2.5 py-1.5 text-[11px] font-normal text-muted-foreground">
                Recent
              </DropdownMenuLabel>
              <div className="grid max-h-48 grid-cols-4 gap-1.5 overflow-y-auto px-1.5 pb-1.5 [scrollbar-width:thin]">
                {recent.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    title="Use photo"
                    disabled={!idle}
                    onClick={() => {
                      void commit(resolveRecentPlaceSrc(photo));
                    }}
                    className="aspect-square overflow-hidden rounded-md bg-muted/40 transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt=""
                      className="size-full object-cover"
                      draggable={false}
                    />
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
