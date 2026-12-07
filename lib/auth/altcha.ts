import { randomInt } from "node:crypto";
import { createChallenge, verifySolution } from "altcha-lib";
import { deriveKey } from "altcha-lib/algorithms/sha";
import type { Challenge, Solution } from "altcha-lib";

function secret(): string {
  const key =
    process.env.ALTCHA_HMAC_KEY ||
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET;
  if (!key) throw new Error("ALTCHA_HMAC_KEY is not set");
  return key;
}

export function createAltchaChallenge() {
  return createChallenge({
    algorithm: "SHA-256",
    cost: 1,
    counter: randomInt(800, 2_500),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    hmacSignatureSecret: secret(),
    deriveKey,
  });
}

/** Widget sends a base64 JSON payload `{ challenge, solution }`. */
export async function verifyAltchaPayload(payload: string): Promise<boolean> {
  try {
    const data = JSON.parse(Buffer.from(payload, "base64").toString("utf8")) as {
      challenge?: Challenge;
      solution?: Solution;
    };
    if (!data.challenge?.parameters || !data.solution) return false;
    const result = await verifySolution({
      challenge: data.challenge,
      solution: data.solution,
      hmacSignatureSecret: secret(),
      deriveKey,
    });
    return result.verified;
  } catch {
    return false;
  }
}
