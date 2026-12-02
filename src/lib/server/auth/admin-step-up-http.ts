import "server-only";

import { createHash } from "node:crypto";
import { AdminStepUpRateLimit } from "../models/admin-step-up-rate-limit";

export const STEP_UP_ATTEMPT_COOKIE = "__Host-manticore-step-up-attempt";
export const STEP_UP_PROOF_COOKIE = "__Host-manticore-step-up-proof";
export const STEP_UP_RETURN_PATH = "/admin/settings/authentication";

export function stepUpCookieOptions(maxAge = 300) {
  if (!Number.isInteger(maxAge) || maxAge < 0 || maxAge > 300) throw new Error("Invalid cookie lifetime");
  return { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/", maxAge };
}

/** Never derive the trusted origin from the incoming Host or proxy headers. */
export function configuredStepUpOrigin(value: string | undefined = process.env.AUTH_URL): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash ||
        url.pathname !== "/") return null;
    return url.origin;
  } catch { return null; }
}

/** Browser JSON mutations must supply the configured exact Origin. */
export function isSameOriginStepUpMutation(request: Request, origin: string | null): boolean {
  if (!origin || !["POST", "PATCH"].includes(request.method)) return false;
  try {
    return new URL(request.url).origin === origin &&
      request.headers.get("origin") === origin &&
      request.headers.get("sec-fetch-site") !== "cross-site" &&
      request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
  } catch { return false; }
}

type Action = "start" | "callback";
const WINDOW_MS = 300_000;
const limits: Record<Action, number> = { start: 5, callback: 10 };

type Counter = (key: string, expiresAt: Date) => Promise<number>;

async function increment(key: string, expiresAt: Date): Promise<number> {
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  const result = await AdminStepUpRateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: false },
  ).lean();
  if (!result || typeof result.count !== "number") throw new Error("Rate counter unavailable");
  return result.count;
}

/** Shared fixed-window abuse limit. Resolve actorId from the canonical server session. */
export async function allowAdminStepUpRequest(
  actorId: string,
  action: Action,
  deps: { now?: () => number; increment?: Counter } = {},
): Promise<boolean> {
  if (!/^[a-f0-9]{24}$/.test(actorId) || (action !== "start" && action !== "callback")) return false;
  try {
    const now = (deps.now ?? Date.now)();
    if (!Number.isSafeInteger(now) || now < 0) return false;
    const bucket = Math.floor(now / WINDOW_MS);
    const key = createHash("sha256").update(JSON.stringify(["admin-step-up-rate-v1", actorId, action, bucket])).digest("hex");
    const count = await (deps.increment ?? increment)(key, new Date((bucket + 2) * WINDOW_MS));
    return Number.isSafeInteger(count) && count > 0 && count <= limits[action];
  } catch { return false; }
}
