"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Figma transfer depended on the slide canvas store — deferred for infinity MVP. */
export function FigmaTransferModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-3xl p-5">
        <DialogHeader>
          <DialogTitle className="text-[13px] font-semibold">Figma</DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            Figma transfer will return with infinity export.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
