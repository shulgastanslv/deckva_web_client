"use client";

import { AttachmentChip } from "@/components/attachment-chip";

import type { AttachedAsset } from "./types";

export function AttachedAssetsList({
  attached,
  busy,
  onRemove,
  onRetry,
}: {
  attached: AttachedAsset[];
  busy: boolean;
  onRemove: (localId: string) => void;
  onRetry: (asset: AttachedAsset) => void;
}) {
  return (
    <ul className="flex w-full flex-col gap-1.5 px-0.5">
      {attached.map((asset) => (
        <li key={asset.localId}>
          <AttachmentChip
            name={asset.name}
            size={asset.size}
            type={asset.type}
            previewUrl={asset.previewUrl}
            status={asset.status}
            progress={asset.progress}
            error={asset.error}
            onRemove={busy ? undefined : () => onRemove(asset.localId)}
            onRetry={
              asset.status === "error" ? () => void onRetry(asset) : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}
