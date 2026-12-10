"use client";

import { useEffect, useState } from "react";
import { LinkIcon as Link } from "@/components/icons/link";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type Props = {
  open: boolean;
  busy?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (url: string) => void;
};

function looksLikeHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function ArticleLinkDialog({
  open,
  busy,
  onOpenChange,
  onConfirm,
}: Props) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (open) setUrl("");
  }, [open]);

  const valid = looksLikeHttpUrl(url);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0">
        <DialogHeader className="border-b border-border/40 px-5 py-4 text-left">
          <DialogTitle className="flex items-center gap-2">
            <Link className="size-5 stroke-[1.5]" />
            From article link
          </DialogTitle>
          <DialogDescription>
            Paste a public blog or article URL. We&apos;ll build a slide plan you
            can edit before design.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 px-5 py-4">
          <Input
            autoFocus
            type="url"
            placeholder="https://…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && valid && !busy) {
                e.preventDefault();
                onConfirm(url.trim());
              }
            }}
          />
          <p className="text-[12px] text-muted-foreground">
            Works with open articles. Paywalled pages usually won&apos;t load.
          </p>
        </div>
        <DialogFooter className="border-t border-border/40 px-5 py-3">
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!valid || busy}
            onClick={() => onConfirm(url.trim())}
          >
            Build outline
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
