import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { createChallenge, randomInt, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/pbkdf2";
import { deriveHmacKeySecret } from "altcha-lib/frameworks/nextjs";
import type { Challenge, Solution } from "altcha-lib";

export const ALTCHA_COOKIE = "deckva_altcha";
const TTL_MS = 10 * 60 * 1000;
const used = new Map<string, number>();

function masterSecret(): string {
  const key =
    process.env.ALTCHA_HMAC_KEY ||
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET;
  if (!key) throw new Error("ALTCHA_HMAC_KEY is not set");
  return key;
}

let derived: Promise<string> | null = null;
function keySecret(): Promise<string> {
  derived ??= deriveHmacKeySecret(masterSecret());
  return derived;
}

function prune(now = Date.now()) {
  for (const [key, exp] of used) {
    if (exp <= now) used.delete(key);
  }
}

function remember(key: string, exp: number) {
  prune();
  if (used.size > 2_000) {
    const oldest = used.keys().next().value;
    if (oldest) used.delete(oldest);
  }
  used.set(key, exp);
}

function decodePayload(payload: string): { challenge: Challenge; solution: Solution } | null {
  const raw = payload.trim();
  if (!raw || raw.length > 8_000) return null;
  try {
    const json = Buffer.from(raw, "base64").toString("utf8");
    const data = JSON.parse(json) as { challenge?: Challenge; solution?: Solution };
    if (!data?.challenge?.parameters || !data.solution) return null;
    return { challenge: data.challenge, solution: data.solution };
  } catch {
    return null;
  }
}

export async function createAltchaChallenge() {
  return createChallenge({
    algorithm: "PBKDF2/SHA-256",
    cost: 1_000,
    counter: randomInt(2_000, 400),
    expiresAt: new Date(Date.now() + TTL_MS),
    hmacSignatureSecret: masterSecret(),
    hmacKeySignatureSecret: await keySecret(),
    deriveKey,
  });
}

/** Checks the solved challenge once. A repeated payload is rejected. */
export async function verifyAltchaPayload(payload: string): Promise<boolean> {
  const decoded = decodePayload(payload);
  if (!decoded) return false;
  const stamp = `p:${payload}`;
  prune();
  if (used.has(stamp)) return false;
  const result = await verifySolution({
    challenge: decoded.challenge,
    solution: decoded.solution,
    deriveKey,
    hmacSignatureSecret: masterSecret(),
    hmacKeySignatureSecret: await keySecret(),
  });
  if (!result.verified) return false;
  remember(stamp, Date.now() + TTL_MS);
  return true;
}

export function issueAltchaPass(): string {
  const exp = Date.now() + TTL_MS;
  const nonce = randomBytes(16).toString("base64url");
  const body = `${exp}.${nonce}`;
  const sig = createHmac("sha256", masterSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

const passAcceptedAt = new Map<string, number>();
/** Browser and Next both hit the Google callback; a second check in this window is the same login. */
const PASS_REUSE_MS = 30_000;

function prunePasses(now = Date.now()) {
  for (const [key, at] of passAcceptedAt) {
    if (now - at > PASS_REUSE_MS) passAcceptedAt.delete(key);
  }
}

/** Accepts a pass from the auth cookie. A later replay is rejected; a duplicate callback is not. */
export function consumeAltchaPass(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expRaw, nonce, sig] = parts as [string, string, string];
  const exp = Number(expRaw);
  const now = Date.now();
  if (!Number.isFinite(exp) || exp < now || !nonce) return false;
  const expected = createHmac("sha256", masterSecret()).update(`${expRaw}.${nonce}`).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const stamp = `t:${token}`;
  prune();
  prunePasses(now);
  const acceptedAt = passAcceptedAt.get(stamp);
  if (acceptedAt !== undefined) return now - acceptedAt < PASS_REUSE_MS;
  passAcceptedAt.set(stamp, now);
  remember(stamp, exp);
  return true;
}
