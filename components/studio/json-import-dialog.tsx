"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";

import { JsonInspector } from "@/components/ui/json-inspector";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { messages } from "@/lib/messages";
import { parseImportedTemplate } from "@/lib/templates/parse";

export function JsonImportDialog({
  open,
  fileName,
  text,
  busy,
  onOpenChange,
  onImport,
}: {
  open: boolean;
  fileName: string;
  text: string;
  busy?: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: () => void;
}) {
  const t = useTranslations("studio.create");
  const tb = useTranslations("studio.browse");
  const tc = useTranslations("common");

  const ready = useMemo(() => {
    try {
      const parsed = parseImportedTemplate(JSON.parse(text) as unknown);
      if (parsed.ok === false) return { ok: false as const, error: parsed.error };
      if (parsed.template.slides.length === 0) {
        return { ok: false as const, error: messages.errors.notCanvasJson };
      }
      return { ok: true as const, slides: parsed.template.slides.length };
    } catch {
      return { ok: false as const, error: null };
    }
  }, [text]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next);
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="space-y-1 px-5 pt-5 text-left">
          <DialogTitle>{t("importJson")}</DialogTitle>
          <DialogDescription>{fileName}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 px-5 py-4">
          <JsonInspector
            text={text}
            title={fileName}
            maxHeight={420}
            label={t("importJson")}
            className="min-w-0"
          />
          {ready.ok ? (
            <p className="text-[13px] text-muted-foreground">
              {tb("slidesCount", { n: ready.slides })}
            </p>
          ) : ready.error ? (
            <p className="text-[13px] text-destructive">{ready.error}</p>
          ) : null}
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => onOpenChange(false)}
          >
            {tc("cancel")}
          </Button>
          <Button type="button" disabled={!ready.ok || busy} onClick={onImport}>
            {busy ? tc("loading") : tc("import")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
