import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { getCurrentAccount, hasCurrentPlatformRole } from "./current-account";
import { beginGoogleAdminStepUp, finishGoogleAdminStepUp } from "./google-step-up-flow";
import {
  allowAdminStepUpRequest, configuredStepUpOrigin, isSameOriginStepUpMutation,
  stepUpCookieOptions, STEP_UP_ATTEMPT_COOKIE, STEP_UP_PROOF_COOKIE, STEP_UP_RETURN_PATH,
} from "./admin-step-up-http";

const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
const BODY_LIMIT = 16384;

export async function boundedJson(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > BODY_LIMIT) throw new Error("Body too large");
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

type Dependencies = {
  origin?: typeof configuredStepUpOrigin;
  account?: typeof getCurrentAccount;
  allow?: typeof allowAdminStepUpRequest;
  begin?: typeof beginGoogleAdminStepUp;
  finish?: typeof finishGoogleAdminStepUp;
  now?: () => number;
};

export function createAdminStepUpRouteHandlers(deps: Dependencies = {}) {
  const origin = deps.origin ?? configuredStepUpOrigin;
  const account = deps.account ?? getCurrentAccount;
  const allow = deps.allow ?? allowAdminStepUpRequest;
  const begin = deps.begin ?? beginGoogleAdminStepUp;
  const finish = deps.finish ?? finishGoogleAdminStepUp;

  async function POST(request: NextRequest) {
    const trusted = origin();
    if (!trusted) return error("Re-authentication is unavailable.", 503);
    if (!isSameOriginStepUpMutation(request, trusted)) return error("Invalid request origin.", 403);
    try {
      const admin = await account();
      if (!admin) return error("Authentication required.", 401);
      if (!hasCurrentPlatformRole(admin, "admin")) return error("Administrator access required.", 403);
      if (!await allow(admin.id, "start")) return error("Too many requests. Try again later.", 429);
      let input: unknown;
      try { input = await boundedJson(request); }
      catch { return error("Invalid authentication settings request.", 400); }
      const result = await begin(input);
      if (!result) return error("Re-authentication is unavailable or the proposed changes are invalid.", 503);
      const destination = new URL(result.authorizationUrl);
      if (destination.origin !== "https://accounts.google.com" ||
          destination.pathname !== "/o/oauth2/v2/auth" ||
          destination.username || destination.password || destination.hash ||
          !result.sealedAttempt || result.sealedAttempt.length > 3800) {
        return error("Re-authentication is unavailable.", 503);
      }
      const response = NextResponse.json({ data: { authorizationUrl: destination.toString() } }, { headers });
      response.cookies.set(STEP_UP_ATTEMPT_COOKIE, result.sealedAttempt, stepUpCookieOptions());
      response.cookies.set(STEP_UP_PROOF_COOKIE, "", stepUpCookieOptions(0));
      return response;
    } catch { return error("Re-authentication is unavailable.", 503); }
  }

  async function GET(request: NextRequest) {
    const trusted = origin();
    if (!trusted) return error("Re-authentication is unavailable.", 503);
    if (new URL(request.url).origin !== trusted) return error("Invalid request destination.", 403);
    let proof: string | null = null;
    let maxAge = 0;
    try {
      const admin = await account();
      // Do not let cookie parsing collapse duplicate attempts into one value.
      const attempts = (request.headers.get("cookie") ?? "").split(";")
        .map((part) => part.trim()).filter((part) => part.startsWith(STEP_UP_ATTEMPT_COOKIE + "="))
        .map((part) => part.slice(STEP_UP_ATTEMPT_COOKIE.length + 1));
      const attempt = attempts.length === 1 ? attempts[0] : null;
      if (admin && hasCurrentPlatformRole(admin, "admin") && attempt &&
          attempt.length <= 3800 && /^[A-Za-z0-9_.-]+$/.test(attempt) && request.url.length <= 8192 &&
          await allow(admin.id, "callback")) {
        const result = await finish(attempt, request.url);
        if (result && /^[a-f0-9]{64}$/.test(result.proof)) {
          const remaining = Math.floor((result.expiresAt.getTime() - (deps.now ?? Date.now)()) / 1000);
          if (Number.isSafeInteger(remaining) && remaining > 0) {
            proof = result.proof;
            maxAge = Math.min(300, remaining);
          }
        }
      }
    } catch { /* Deny without exposing provider errors. */ }
    const destination = new URL(STEP_UP_RETURN_PATH, trusted);
    destination.searchParams.set("stepUp", proof ? "success" : "failed");
    const response = NextResponse.redirect(destination, { status: 303, headers });
    response.cookies.set(STEP_UP_ATTEMPT_COOKIE, "", stepUpCookieOptions(0));
    response.cookies.set(STEP_UP_PROOF_COOKIE, proof ?? "", stepUpCookieOptions(maxAge));
    return response;
  }

  return { POST, GET };
}
