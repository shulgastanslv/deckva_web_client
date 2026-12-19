import { NextResponse } from "next/server";

import {
  exchangeGoogleDriveCode,
  fetchGoogleDriveProfile,
  googleDriveScopes,
} from "@/lib/connectors/google-drive";
import { isConnectorProviderId } from "@/lib/connectors/map";
import { appBaseUrl, verifyOAuthState } from "@/lib/connectors/oauth-state";
import { connectionsPath, studioConnectorPath, UrlParam } from "@/lib/keys";
import {
  exchangePinterestCode,
  fetchPinterestProfile,
  pinterestScopes,
} from "@/lib/connectors/pinterest";
import {
  recordConnectorEvent,
  upsertConnectedAccount,
} from "@/lib/connectors/store";
import type { ConnectorProviderId } from "@/lib/connectors/types";

function redirectResult(
  provider: ConnectorProviderId,
  status: "connected" | "error",
  detail?: string,
) {
  const params: Record<string, string> = {
    [UrlParam.provider]: provider,
    [UrlParam.status]: status,
  };
  if (detail) params[UrlParam.detail] = detail;
  const search = new URLSearchParams(params);
  return NextResponse.redirect(
    `${appBaseUrl()}${studioConnectorPath(provider)}?${search.toString()}`,
  );
}

export async function GET(
  request: Request,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider: raw } = await context.params;
  if (!isConnectorProviderId(raw)) {
    return NextResponse.redirect(
      `${appBaseUrl()}${connectionsPath({ [UrlParam.error]: "unknown_provider" })}`,
    );
  }
  const provider = raw as ConnectorProviderId;
  const url = new URL(request.url);
  const error = url.searchParams.get(UrlParam.error);
  const code = url.searchParams.get(UrlParam.code);
  const state = url.searchParams.get(UrlParam.state);

  if (error) return redirectResult(provider, "error", error);
  if (!code || !state) {
    return redirectResult(provider, "error", "missing_code");
  }

  const payload = verifyOAuthState(state);
  if (!payload || payload.provider !== provider) {
    return redirectResult(provider, "error", "invalid_state");
  }

  try {
    if (provider === "google-drive") {
      const tokens = await exchangeGoogleDriveCode(code);
      const profile = await fetchGoogleDriveProfile(tokens.access_token);
      await upsertConnectedAccount({
        userId: payload.userId,
        provider,
        externalAccountId: profile.id,
        displayName: profile.name || profile.email || profile.id,
        avatarUrl: profile.picture ?? null,
        scopes:
          tokens.scope?.split(/\s+/).filter(Boolean) ?? googleDriveScopes(),
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token ?? null,
        expiresInSeconds: tokens.expires_in ?? null,
        metadata: { email: profile.email },
      });
      return redirectResult(provider, "connected");
    }

    const tokens = await exchangePinterestCode(code);
    const profile = await fetchPinterestProfile(tokens.access_token);
    await upsertConnectedAccount({
      userId: payload.userId,
      provider,
      externalAccountId: profile.id,
      displayName: profile.username
        ? `@${profile.username}`
        : profile.id,
      avatarUrl: profile.profile_image ?? null,
      scopes: pinterestScopes(),
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      expiresInSeconds: tokens.expires_in ?? null,
      metadata: { username: profile.username },
    });
    return redirectResult(provider, "connected");
  } catch (err) {
    console.error(`connector callback ${provider}:`, err);
    await recordConnectorEvent({
      userId: payload.userId,
      provider,
      kind: "ERROR",
      label: err instanceof Error ? err.message.slice(0, 120) : "OAuth failed",
    }).catch(() => undefined);
    return redirectResult(provider, "error", "oauth_failed");
  }
}
