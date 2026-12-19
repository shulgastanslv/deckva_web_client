import { NextResponse } from "next/server";

import { getUserId } from "@/lib/auth/session";
import {
  googleDriveAuthUrl,
  googleDriveConfigured,
} from "@/lib/connectors/google-drive";
import { isConnectorProviderId } from "@/lib/connectors/map";
import { appBaseUrl, signOAuthState } from "@/lib/connectors/oauth-state";
import { authLandingPath, connectionsPath, UrlParam } from "@/lib/keys";
import {
  pinterestAuthUrl,
  pinterestConfigured,
} from "@/lib/connectors/pinterest";
import type { ConnectorProviderId } from "@/lib/connectors/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  if (!isConnectorProviderId(raw)) {
    return NextResponse.redirect(
      `${appBaseUrl()}${connectionsPath({ [UrlParam.error]: "unknown_provider" })}`,
    );
  }
  const provider = raw as ConnectorProviderId;

  const userId = await getUserId();
  if (!userId) {
    return NextResponse.redirect(
      `${appBaseUrl()}${authLandingPath(`/api/connectors/${provider}/connect`)}`,
    );
  }

  if (provider === "google-drive" && !googleDriveConfigured()) {
    return NextResponse.redirect(
      `${appBaseUrl()}${connectionsPath({ [UrlParam.error]: "google_not_configured" })}`,
    );
  }
  if (provider === "pinterest" && !pinterestConfigured()) {
    return NextResponse.redirect(
      `${appBaseUrl()}${connectionsPath({ [UrlParam.error]: "pinterest_not_configured" })}`,
    );
  }

  const state = signOAuthState({ userId, provider });
  const url =
    provider === "pinterest"
      ? pinterestAuthUrl(state)
      : googleDriveAuthUrl(state);

  return NextResponse.redirect(url);
}
