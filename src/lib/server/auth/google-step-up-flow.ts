import "server-only";

import { hkdfSync, randomBytes } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";
import { z } from "zod";
import { getCurrentAccount, hasCurrentPlatformRole } from "./current-account";
import { getAuthMethodReadiness } from "./auth-method-readiness";
import { buildAuthMethodSettingsCommand } from "./auth-method-settings-command";
import { digestAuthMethodSettingsCommand, getAuthMethodSettingsSnapshot, matchesRecordedAuthMethodRevision, readRecordedAuthMethodRevision } from "../services/auth-method-settings-service";
import { createAdminStepUpChallenge, completeAdminStepUpChallenge } from "./admin-step-up-challenge";
import { buildGoogleStepUpAuthorizationUrl, verifyGoogleStepUpCallback } from "./google-step-up-adapter";

const hex = z.string().regex(/^[a-f0-9]{64}$/);
const actor = z.string().regex(/^[a-f0-9]{24}$/);
const attemptSchema = z.object({
  actorId: actor, sessionId: hex, state: hex, nonce: hex, verifier: hex,
  clientId: z.string().min(1), redirectUri: z.string().min(1),
}).strict();
type Attempt = z.infer<typeof attemptSchema>;
type Config = { clientId: string; clientSecret: string; redirectUri: string; secret: string };
const issuer = "manticore-admin-step-up";
const audience = "manticore-google-step-up-attempt";
const lifetime = 300;

function key(secret: string): Uint8Array {
  if (Buffer.byteLength(secret, "utf8") < 32) throw new Error("Insufficient secret");
  return new Uint8Array(hkdfSync("sha256", secret, "manticore-step-up-v1", audience, 32));
}

export async function sealGoogleStepUpAttempt(attempt: Attempt, secret: string, now = new Date()) {
  const parsed = attemptSchema.parse(attempt);
  const seconds = Math.floor(now.getTime() / 1000);
  return new EncryptJWT(parsed).setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuer(issuer).setAudience(audience).setIssuedAt(seconds)
    .setExpirationTime(seconds + lifetime).encrypt(key(secret));
}

export async function openGoogleStepUpAttempt(sealed: string, secret: string, now = new Date()): Promise<Attempt | null> {
  if (typeof sealed !== "string" || sealed.length > 8192) return null;
  try {
    const { payload } = await jwtDecrypt(sealed, key(secret), {
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
      issuer, audience, currentDate: now, maxTokenAge: "5m",
      requiredClaims: ["iat", "exp"],
    });
    const { iss: _iss, aud: _aud, iat: _iat, exp: _exp, ...attempt } = payload;
    void _iss; void _aud; void _iat; void _exp;
    const result = attemptSchema.safeParse(attempt);
    return result.success ? result.data : null;
  } catch { return null; }
}

function acceptedConfig(): Config | null {
  if (!getAuthMethodReadiness().some((item) => item.methodId === "google" && item.canEnable)) return null;
  const { AUTH_URL, AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET } = process.env;
  if (!AUTH_URL || !AUTH_SECRET || !AUTH_GOOGLE_ID || !AUTH_GOOGLE_SECRET) return null;
  try {
    const origin = new URL(AUTH_URL);
    if (origin.protocol !== "https:" || origin.username || origin.password || origin.search || origin.hash) return null;
    return {
      clientId: AUTH_GOOGLE_ID, clientSecret: AUTH_GOOGLE_SECRET, secret: AUTH_SECRET,
      redirectUri: new URL("/api/admin/auth-methods/step-up/callback", origin.origin).toString(),
    };
  } catch { return null; }
}

async function currentAdmin() {
  const { auth } = await import("../../../auth");
  const session = await auth();
  const userId = (session?.user as { id?: unknown } | undefined)?.id;
  const sessionId = (session as { manticoreSessionId?: unknown } | null)?.manticoreSessionId;
  const account = await getCurrentAccount();
  if (!account || !hasCurrentPlatformRole(account, "admin") || account.id !== userId ||
      !hex.safeParse(sessionId).success) return null;
  return { account, sessionId: sessionId as string };
}

const commandSchema = z.object({
  expectedRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(z.unknown()),
  changeReason: z.string().trim().min(8).max(500),
  rollbackRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
}).strict();

type Dependencies = {
  config?: typeof acceptedConfig;
  admin?: typeof currentAdmin;
  snapshot?: typeof getAuthMethodSettingsSnapshot;
  recorded?: typeof readRecordedAuthMethodRevision;
  readiness?: typeof getAuthMethodReadiness;
  challenge?: typeof createAdminStepUpChallenge;
  verify?: typeof verifyGoogleStepUpCallback;
  complete?: typeof completeAdminStepUpChallenge;
};

/** Internal only. Future route owns CSRF, rate limits and secure cookie handling. */
export async function beginGoogleAdminStepUp(input: unknown, deps: Dependencies = {}) {
  try {
    const config = (deps.config ?? acceptedConfig)();
    if (!config) return null;
    const parsed = commandSchema.safeParse(input);
    if (!parsed.success) return null;
    const admin = await (deps.admin ?? currentAdmin)();
    if (!admin) return null;
    const current = await (deps.snapshot ?? getAuthMethodSettingsSnapshot)();
    if (!current.ok) return null;
    const command = buildAuthMethodSettingsCommand({
      ...parsed.data, accountStatus: admin.account.status, adminUserId: admin.account.id,
      grants: admin.account.grants, currentRevision: current.snapshot.revision,
      readiness: (deps.readiness ?? getAuthMethodReadiness)(),
    });
    if (!command) return null;
    if (command.rollbackRevision !== undefined && !matchesRecordedAuthMethodRevision(command,
      await (deps.recorded ?? readRecordedAuthMethodRevision)(command.rollbackRevision))) return null;
    const challenge = await (deps.challenge ?? createAdminStepUpChallenge)({
      actorId: admin.account.id, sessionId: admin.sessionId, provider: "google",
      commandDigest: digestAuthMethodSettingsCommand(command),
    });
    if (!challenge) return null;
    const attempt = { ...challenge, verifier: randomBytes(32).toString("hex"),
      actorId: admin.account.id, sessionId: admin.sessionId,
      clientId: config.clientId, redirectUri: config.redirectUri };
    const authorizationUrl = buildGoogleStepUpAuthorizationUrl(config, attempt);
    if (!authorizationUrl) return null;
    return { authorizationUrl, sealedAttempt: await sealGoogleStepUpAttempt(attempt, config.secret) };
  } catch { return null; }
}

/** Internal only. Returns proof to a future trusted route, never via redirect URL. */
export async function finishGoogleAdminStepUp(sealedAttempt: string, callbackUrl: string, deps: Dependencies = {}) {
  try {
    const config = (deps.config ?? acceptedConfig)();
    if (!config) return null;
    const admin = await (deps.admin ?? currentAdmin)();
    if (!admin) return null;
    const attempt = await openGoogleStepUpAttempt(sealedAttempt, config.secret);
    if (!attempt || attempt.actorId !== admin.account.id || attempt.sessionId !== admin.sessionId ||
        attempt.clientId !== config.clientId || attempt.redirectUri !== config.redirectUri) return null;
    const verified = await (deps.verify ?? verifyGoogleStepUpCallback)(config, attempt, callbackUrl);
    if (!verified || verified.nonce !== attempt.nonce) return null;
    return await (deps.complete ?? completeAdminStepUpChallenge)({
      actorId: admin.account.id, sessionId: admin.sessionId, provider: "google",
      state: attempt.state, ...verified,
    });
  } catch { return null; }
}
