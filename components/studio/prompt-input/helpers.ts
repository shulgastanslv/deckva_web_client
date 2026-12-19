import {
  ChatCommandKind,
  type ChatCommand,
} from "@/lib/studio/chat-commands";

import type { AttachedAsset } from "./types";

export function intentFromCommand(
  command: ChatCommand | null,
  selectedStyleName: string | null,
) {
  if (!command) {
    return {
      styleName: selectedStyleName,
      personalStyleId: null as string | null,
      builtinSlash: null as string | null,
    };
  }
  const isBuiltin =
    command.kind === ChatCommandKind.Image ||
    command.kind === ChatCommandKind.Video ||
    command.kind === ChatCommandKind.Carousel;
  return {
    styleName: command.styleName ?? selectedStyleName,
    personalStyleId: command.personalId ?? null,
    builtinSlash: isBuiltin ? command.slash : null,
  };
}

export function revokeAttachedPreviews(assets: AttachedAsset[]) {
  for (const asset of assets) {
    if (asset.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(asset.previewUrl);
    }
  }
}

export function uploadsAreBusy(attached: AttachedAsset[]) {
  return attached.some(
    (row) => row.status === "uploading" || row.status === "processing",
  );
}
