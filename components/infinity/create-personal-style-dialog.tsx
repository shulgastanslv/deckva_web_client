"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  createPersonalStyle,
  type PersonalStyleDto,
} from "@/actions/personal-styles";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PersonalStyleKind,
  type PersonalStyleKind as PersonalStyleKindT,
} from "@/lib/studio/chat-types";

export function CreatePersonalStyleDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (style: PersonalStyleDto) => void;
}) {
  const t = useTranslations("infinity.generate.commands");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [kind, setKind] = useState<PersonalStyleKindT>(
    PersonalStyleKind.Carousel,
  );
  const [command, setCommand] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setName("");
    setDescription("");
    setPrompt("");
    setKind(PersonalStyleKind.Carousel);
    setCommand("");
  };

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await createPersonalStyle({
        name,
        description: description || null,
        prompt,
        kind,
        command: command || null,
        favorite: false,
      });
      if (result.success === false) {
        toast.error(result.error);
        return;
      }
      onCreated(result.style);
      reset();
      onOpenChange(false);
      toast.success(t("created"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("createTitle")}</DialogTitle>
          <DialogDescription>{t("createBody")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-1">
          <div className="space-y-1.5">
            <label className="text-[12px] text-muted-foreground">
              {t("fieldName")}
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("fieldNamePlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] text-muted-foreground">
              {t("fieldKind")}
            </label>
            <Select
              value={kind}
              onValueChange={(value) =>
                setKind(value as PersonalStyleKindT)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PersonalStyleKind.Carousel}>
                  {t("kindCarousel")}
                </SelectItem>
                <SelectItem value={PersonalStyleKind.Image}>
                  {t("kindImage")}
                </SelectItem>
                <SelectItem value={PersonalStyleKind.Video}>
                  {t("kindVideo")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] text-muted-foreground">
              {t("fieldCommand")}
            </label>
            <Input
              value={command}
              onChange={(e) =>
                setCommand(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))
              }
              placeholder={t("fieldCommandPlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] text-muted-foreground">
              {t("fieldDescription")}
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("fieldDescriptionPlaceholder")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] text-muted-foreground">
              {t("fieldPrompt")}
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t("fieldPromptPlaceholder")}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            onClick={() => void submit()}
            disabled={busy || name.trim().length < 1 || prompt.trim().length < 2}
          >
            {t("save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
