import "server-only";

import { createHash, createPublicKey, verify } from "node:crypto";
import { z } from "zod";

export const GOOGLE_ACCEPTANCE_GATES = [
  "callback-domain", "provider-flow", "identity-linking", "fresh-reauthentication",
  "session-rotation-revocation", "recovery-alerts", "abuse-protection",
  "monitoring-incident-response", "privacy-retention", "market-legal",
  "outage-fallback", "security-regression", "owner-browser-accessibility",
] as const;

type Environment = Record<string, string | undefined>;
const sha256 = /^[a-f0-9]{64}$/;
const deploymentId = /^[A-Za-z0-9._:-]{1,128}$/;
const releaseSha = /^[a-f0-9]{40}$/;
const date = z.string().refine((value) => {
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
});
const recordSchema = z.object({
  version: z.literal(1),
  provider: z.literal("google"),
  deploymentId: z.string().regex(deploymentId),
  releaseSha: z.string().regex(releaseSha),
  configRevision: z.string().regex(deploymentId),
  origin: z.string().max(512),
  clientIdFingerprint: z.string().regex(sha256),
  issuedAt: date,
  expiresAt: date,
  gates: z.array(z.object({
    gate: z.enum(GOOGLE_ACCEPTANCE_GATES),
    evidenceRef: z.string().regex(/^[A-Za-z0-9._:/-]{8,256}$/),
    verifiedAt: date,
  }).strict()).length(GOOGLE_ACCEPTANCE_GATES.length),
}).strict();

const envelopeSchema = z.object({
  payload: z.string().min(1).max(32768).regex(/^[A-Za-z0-9_-]+$/),
  signature: z.string().regex(/^[A-Za-z0-9_-]{86}$/),
}).strict();

const MAX_VALIDITY = 30 * 24 * 60 * 60 * 1000;

/**
 * Evidence is an attestation, not a substitute for independently completing
 * every gate. The public key and deployment bindings must be managed out of
 * band by the deployment owner, never by the admin settings API.
 */
export function hasVerifiedGoogleAcceptance(environment: Environment, now = new Date()): boolean {
  try {
    const raw = environment.MANTICORE_AUTH_GOOGLE_ACCEPTANCE;
    const publicKey = environment.MANTICORE_AUTH_ACCEPTANCE_PUBLIC_KEY;
    const clientId = environment.AUTH_GOOGLE_ID;
    const configuredOrigin = environment.AUTH_URL;
    if (!raw || raw.length > 34000 || !publicKey || publicKey.length > 1024 ||
        !clientId || !configuredOrigin || !Number.isFinite(now.getTime())) return false;
    const origin = new URL(configuredOrigin);
    if (origin.protocol !== "https:" || origin.username || origin.password ||
        origin.pathname !== "/" || origin.search || origin.hash) return false;
    const envelope = envelopeSchema.parse(JSON.parse(raw));
    const bytes = Buffer.from(envelope.payload, "base64url");
    const signature = Buffer.from(envelope.signature, "base64url");
    if (bytes.toString("base64url") !== envelope.payload ||
        signature.toString("base64url") !== envelope.signature || signature.length !== 64) return false;
    const key = createPublicKey(publicKey);
    if (key.asymmetricKeyType !== "ed25519" || !verify(null, bytes, key, signature)) return false;
    const record = recordSchema.parse(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)));
    if (record.deploymentId !== environment.MANTICORE_DEPLOYMENT_ID ||
        record.releaseSha !== environment.MANTICORE_RELEASE_SHA ||
        record.configRevision !== environment.MANTICORE_AUTH_CONFIG_REVISION ||
        record.origin !== origin.origin ||
        record.clientIdFingerprint !== createHash("sha256").update(clientId).digest("hex")) return false;
    const issued = Date.parse(record.issuedAt);
    const expires = Date.parse(record.expiresAt);
    const current = now.getTime();
    if (issued > current || expires <= current || expires <= issued ||
        expires - issued > MAX_VALIDITY) return false;
    if (new Set(record.gates.map((item) => item.gate)).size !== GOOGLE_ACCEPTANCE_GATES.length) return false;
    return record.gates.every((item) => {
      const verified = Date.parse(item.verifiedAt);
      return verified <= issued && verified >= issued - MAX_VALIDITY;
    });
  } catch { return false; }
}
