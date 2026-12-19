import { type AttachmentStatus } from "@/components/attachment-chip";

export type AttachedAsset = {
  localId: string;
  name: string;
  size: number;
  type: string;
  file: File;
  previewUrl: string;
  status: AttachmentStatus;
  progress: number;
  error?: string;
  assetId?: string;
};
