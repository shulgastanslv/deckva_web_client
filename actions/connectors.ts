"use server";

import {
  createMediaAsset,
  type MediaAssetListItem,
} from "@/actions/assets";
import { requireUserId } from "@/lib/auth/session";
import { resolveGoogleDriveAccess } from "@/lib/connectors/google-drive-account";
import {
  downloadGoogleDriveFile,
  listGoogleDriveImages,
  type GoogleDriveImageFile,
} from "@/lib/connectors/google-drive";
import { isConnectorProviderId } from "@/lib/connectors/map";
import {
  disconnectConnector,
  getConnectorAnalytics,
  listConnectorPublic,
  recordConnectorEvent,
} from "@/lib/connectors/store";
import type {
  ConnectorAnalytics,
  ConnectorPeriod,
  ConnectorProviderId,
  ConnectorPublic,
} from "@/lib/connectors/types";
import { getMessages } from "@/lib/messages";
import { prisma } from "@/lib/prisma";

type ActionResult<T extends object = object> =
  | ({ success: true } & T)
  | { success: false; error: string };

export async function listConnectors(): Promise<
  ActionResult<{ connectors: ConnectorPublic[] }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const connectors = await listConnectorPublic(userId);
    return { success: true, connectors };
  } catch (err) {
    console.error("listConnectors error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getConnectorsAnalytics(input?: {
  period?: ConnectorPeriod;
  provider?: string;
}): Promise<ActionResult<{ analytics: ConnectorAnalytics }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    const period =
      input?.period === "7d" || input?.period === "90d" ? input.period : "30d";
    const provider =
      input?.provider && isConnectorProviderId(input.provider)
        ? input.provider
        : undefined;
    const analytics = await getConnectorAnalytics(userId, { period, provider });
    return { success: true, analytics };
  } catch (err) {
    console.error("getConnectorsAnalytics error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function getConnectorDetail(provider: string): Promise<
  ActionResult<{
    connector: ConnectorPublic;
    analytics: ConnectorAnalytics;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!isConnectorProviderId(provider)) {
      return { success: false, error: messages.errors.generic };
    }
    const [connectors, analytics] = await Promise.all([
      listConnectorPublic(userId),
      getConnectorAnalytics(userId, { period: "30d", provider }),
    ]);
    const connector = connectors.find((row) => row.id === provider);
    if (!connector) {
      return { success: false, error: messages.errors.generic };
    }
    return { success: true, connector, analytics };
  } catch (err) {
    console.error("getConnectorDetail error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function disconnectConnectorAction(
  provider: string,
): Promise<ActionResult<{ connectors: ConnectorPublic[] }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };
    if (!isConnectorProviderId(provider)) {
      return { success: false, error: messages.errors.generic };
    }
    await disconnectConnector(userId, provider);
    const connectors = await listConnectorPublic(userId);
    return { success: true, connectors };
  } catch (err) {
    console.error("disconnectConnectorAction error:", err);
    return { success: false, error: messages.errors.generic };
  }
}

export async function listGoogleDriveFilesAction(input?: {
  query?: string;
  pageToken?: string;
}): Promise<
  ActionResult<{
    connected: boolean;
    files: GoogleDriveImageFile[];
    nextPageToken: string | null;
  }>
> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const auth = await resolveGoogleDriveAccess(userId);
    if (!auth) {
      return {
        success: true,
        connected: false,
        files: [],
        nextPageToken: null,
      };
    }

    const listed = await listGoogleDriveImages(auth.accessToken, {
      query: input?.query,
      pageToken: input?.pageToken,
    });

    await prisma.connectorAccount.update({
      where: { id: auth.accountId },
      data: { lastSyncedAt: new Date() },
    });

    return {
      success: true,
      connected: true,
      files: listed.files,
      nextPageToken: listed.nextPageToken,
    };
  } catch (err) {
    console.error("listGoogleDriveFilesAction error:", err);
    return { success: false, error: messages.errors.loadAssets };
  }
}

export async function importGoogleDriveFileAction(input: {
  fileId: string;
  dataUrl?: string;
  name?: string;
  tags?: string[];
}): Promise<ActionResult<{ asset: MediaAssetListItem }>> {
  const messages = await getMessages();
  try {
    const userId = await requireUserId();
    if (!userId) return { success: false, error: messages.errors.signIn };

    const fileId = input.fileId?.trim();
    if (!fileId) return { success: false, error: messages.errors.generic };

    const auth = await resolveGoogleDriveAccess(userId);
    if (!auth) {
      return { success: false, error: "Google Drive is not connected" };
    }

    let dataUrl = input.dataUrl?.trim() ?? "";
    let name = input.name?.trim() || "";

    if (!dataUrl.startsWith("data:image/")) {
      const downloaded = await downloadGoogleDriveFile(
        auth.accessToken,
        fileId,
      );
      dataUrl = `data:${downloaded.mimeType};base64,${downloaded.bytes.toString("base64")}`;
      if (!name) {
        name =
          downloaded.name.replace(/\.[^.]+$/, "") || downloaded.name;
      }
    }

    const created = await createMediaAsset({
      name: name || "Drive image",
      dataUrl,
      tags: ["google-drive", ...(input.tags ?? [])],
    });
    if (created.success === false) return created;

    await recordConnectorEvent({
      userId,
      provider: "google-drive",
      kind: "IMPORT",
      label: created.asset.name,
      connectorId: auth.accountId,
      meta: { fileId, assetId: created.asset.id },
    });

    await prisma.connectorAccount.update({
      where: { id: auth.accountId },
      data: { lastSyncedAt: new Date() },
    });

    return { success: true, asset: created.asset };
  } catch (err) {
    console.error("importGoogleDriveFileAction error:", err);
    return { success: false, error: messages.errors.saveAsset };
  }
}

export type { ConnectorProviderId, GoogleDriveImageFile };
