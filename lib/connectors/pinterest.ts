import { connectorCallbackUrl } from "@/lib/connectors/oauth-state";

const PINTEREST_SCOPES = ["boards:read", "pins:read", "user_accounts:read"] as const;

export function pinterestConfigured(): boolean {
  return Boolean(
    process.env.PINTEREST_CLIENT_ID?.trim() &&
      process.env.PINTEREST_CLIENT_SECRET?.trim(),
  );
}

export function pinterestScopes(): string[] {
  return [...PINTEREST_SCOPES];
}

export function pinterestAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.PINTEREST_CLIENT_ID || "",
    redirect_uri: connectorCallbackUrl("pinterest"),
    response_type: "code",
    scope: PINTEREST_SCOPES.join(","),
    state,
  });
  return `https://www.pinterest.com/oauth/?${params.toString()}`;
}

export type PinterestTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
  token_type?: string;
};

export async function exchangePinterestCode(
  code: string,
): Promise<PinterestTokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: connectorCallbackUrl("pinterest"),
  });
  const basic = Buffer.from(
    `${process.env.PINTEREST_CLIENT_ID || ""}:${process.env.PINTEREST_CLIENT_SECRET || ""}`,
  ).toString("base64");
  const res = await fetch("https://api.pinterest.com/v5/oauth/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Pinterest token exchange failed: ${text.slice(0, 200)}`);
  }
  return (await res.json()) as PinterestTokenResponse;
}

export async function fetchPinterestProfile(accessToken: string): Promise<{
  id: string;
  username?: string;
  profile_image?: string;
}> {
  const res = await fetch("https://api.pinterest.com/v5/user_account", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error("Failed to load Pinterest profile");
  }
  const data = (await res.json()) as {
    id?: string;
    username?: string;
    profile_image?: string;
  };
  if (!data.id) throw new Error("Pinterest profile missing id");
  return {
    id: data.id,
    username: data.username,
    profile_image: data.profile_image,
  };
}
