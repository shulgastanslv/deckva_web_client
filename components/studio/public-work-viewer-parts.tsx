"use client";

import type { ReactNode, RefObject } from "react";

import { PlusIcon as Plus } from "@/components/icons/plus";
import { XIcon as X } from "@/components/icons/x";
import { cn } from "@/lib/utils";

export const GOALS = ["educate", "sell", "announce", "inspire", "other"] as const;
export const SLIDE_COUNTS = [4, 6, 8, 10] as const;
export const ACCEPT_IMAGES = "image/png,image/jpeg,image/jpg,image/webp,image/gif";

export type GoalId = (typeof GOALS)[number];

export type LocalUpload = {
  localId: string;
  name: string;
  previewUrl: string;
  file: File;
};

export function clipAnswer(value: string) {
  return value.trim().slice(0, 240);
}

export function HeaderAction({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md transition-colors",
        pressed
          ? "bg-muted/70 text-foreground"
          : "bg-muted/40 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function UploadBucket({
  label,
  hint,
  items,
  inputRef,
  onPick,
  onRemove,
}: {
  label: string;
  hint: string;
  items: LocalUpload[];
  inputRef: RefObject<HTMLInputElement | null>;
  onPick: (files: FileList | File[]) => void;
  onRemove: (localId: string) => void;
}) {
  return (
    <div className="mt-4">
      <p className="text-[13px] font-normal text-foreground">{label}</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_IMAGES}
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files) onPick(event.target.files);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (event.dataTransfer.files.length > 0) {
            onPick(event.dataTransfer.files);
          }
        }}
        className="mt-1.5 flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl bg-muted/40 px-3 py-4 text-center transition-colors hover:bg-muted/60"
      >
        <Plus className="size-5 stroke-[1.5] text-muted-foreground" />
        <span className="text-[13px] font-normal text-muted-foreground">
          {hint}
        </span>
      </button>
      {items.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {items.map((row) => (
            <div
              key={row.localId}
              className="relative size-12 overflow-hidden rounded-md bg-muted/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={row.previewUrl}
                alt=""
                className="size-full object-cover"
              />
              <button
                type="button"
                aria-label={row.name}
                onClick={() => onRemove(row.localId)}
                className="absolute top-0.5 right-0.5 inline-flex size-5 items-center justify-center rounded-md bg-background/80 text-foreground"
              >
                <X className="size-3 stroke-[1.5]" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
