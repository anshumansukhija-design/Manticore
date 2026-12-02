import "server-only";

import { createHash } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

const ISSUER = "https://accounts.google.com";
const TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
const AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"), {
  timeoutDuration: 5000,
});
const hex = /^[a-f0-9]{64}$/;

type Config = { clientId: string; clientSecret: string; redirectUri: string };
type Attempt = { state: string; nonce: string; verifier: string };
type Dependencies = { fetch?: typeof fetch; keys?: JWTVerifyGetKey; now?: () => Date };

function valid(config: Config, attempt: Attempt): boolean {
  try {
    const uri = new URL(config.redirectUri);
    return Boolean(config.clientId.trim() && config.clientSecret.trim() &&
      !uri.username && !uri.password && !uri.search && !uri.hash &&
      (uri.protocol === "https:" || (uri.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(uri.hostname))) &&
      hex.test(attempt.state) && hex.test(attempt.nonce) && hex.test(attempt.verifier));
  } catch {
    return false;
  }
}

/** Internal adapter only. Caller must supply a server-owned attempt and config. */
export function buildGoogleStepUpAuthorizationUrl(config: Config, attempt: Attempt): string | null {
  if (!valid(config, attempt)) return null;
  const url = new URL(AUTH_ENDPOINT);
  url.search = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "openid",
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: createHash("sha256").update(attempt.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
    claims: JSON.stringify({ id_token: { auth_time: { essential: true } } }),
  }).toString();
  return url.toString();
}

/**
 * Exchanges a callback code and validates Google's signed ID token. The caller
 * must recover the original server-owned attempt, enforce challenge/session
 * binding, and compare authTime to challenge issuance before issuing proof.
 * Selecting an account alone is not evidence of fresh authentication.
 */
export async function verifyGoogleStepUpCallback(
  config: Config,
  attempt: Attempt,
  callbackUrl: string,
  dependencies: Dependencies = {},
): Promise<{ subject: string; nonce: string; authTime: number } | null> {
  if (!valid(config, attempt)) return null;
  try {
    const callback = new URL(callbackUrl);
    const redirect = new URL(config.redirectUri);
    if (callback.origin !== redirect.origin || callback.pathname !== redirect.pathname ||
        callback.hash || callback.username || callback.password) return null;
    const params = callback.searchParams;
    if (params.has("error") || params.getAll("state").length !== 1 ||
        params.get("state") !== attempt.state || params.getAll("iss").length !== 1 ||
        params.get("iss") !== ISSUER || params.getAll("code").length !== 1) return null;
    const code = params.get("code");
    if (!code || code.length > 4096) return null;

    const response = await (dependencies.fetch ?? fetch)(TOKEN_ENDPOINT, {
      method: "POST", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code", code, client_id: config.clientId,
        client_secret: config.clientSecret, redirect_uri: config.redirectUri,
        code_verifier: attempt.verifier,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") return null;
    const token = data as Record<string, unknown>;
    if (typeof token.id_token !== "string" || token.id_token.length > 32768 ||
        typeof token.access_token !== "string" || token.access_token.length > 32768 ||
        token.token_type !== "Bearer") return null;

    const now = dependencies.now?.() ?? new Date();
    const { payload } = await jwtVerify(token.id_token, dependencies.keys ?? googleKeys, {
      algorithms: ["RS256"], issuer: [ISSUER, "accounts.google.com"],
      audience: config.clientId, currentDate: now, maxTokenAge: "5m",
      requiredClaims: ["sub", "exp", "iat", "nonce", "auth_time", "at_hash"],
    });
    const { sub, nonce, auth_time: authTime, iat, azp, aud } = payload;
    const nowSeconds = Math.floor(now.getTime() / 1000);
    const expectedAccessHash = createHash("sha256").update(token.access_token).digest().subarray(0, 16).toString("base64url");
    if (typeof sub !== "string" || !sub || sub.length > 255 || sub !== sub.trim() ||
        nonce !== attempt.nonce || typeof authTime !== "number" || !Number.isSafeInteger(authTime) ||
        authTime <= nowSeconds - 300 || authTime > nowSeconds ||
        typeof iat !== "number" || !Number.isSafeInteger(iat) || authTime > iat || iat > nowSeconds ||
        (azp !== undefined && azp !== config.clientId) ||
        (Array.isArray(aud) && (aud.length !== 1 || aud[0] !== config.clientId)) ||
        payload.at_hash !== expectedAccessHash) return null;
    return { subject: sub, nonce, authTime };
  } catch {
    // No provider responses, tokens, credentials or exception text escape.
    return null;
  }
}
