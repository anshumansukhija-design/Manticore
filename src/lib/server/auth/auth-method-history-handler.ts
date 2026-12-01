import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import { AuditEvent } from "../models/audit-event";
import { getCurrentAccount, hasCurrentPlatformRole } from "./current-account";

const PAGE_SIZE = 20;
const headers = { "Cache-Control": "no-store" };
const entrySchema = z.object({
  methodId: z.enum(AUTH_METHOD_IDS),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(100),
}).strict();
const snapshotSchema = z.object({
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(entrySchema).length(AUTH_METHOD_IDS.length),
}).strict().refine((snapshot) =>
  new Set(snapshot.methods.map((entry) => entry.methodId)).size === AUTH_METHOD_IDS.length &&
  new Set(snapshot.methods.map((entry) => entry.position)).size === AUTH_METHOD_IDS.length);
const versionSchema = z.object({
  action: z.enum(["auth.methods.updated", "auth.methods.bootstrapped"]),
  actorType: z.enum(["user", "system"]),
  actorUserId: z.string().regex(/^[a-f0-9]{24}$/).nullable(),
  reason: z.string().min(8).max(500),
  createdAt: z.date(),
  restoredFromRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
  authSettingsTransition: z.object({ before: snapshotSchema, after: snapshotSchema }).strict(),
}).strict().refine((record) =>
  record.authSettingsTransition.after.revision === record.authSettingsTransition.before.revision + 1 &&
  (record.restoredFromRevision === undefined || (record.action === "auth.methods.updated" &&
    record.restoredFromRevision < record.authSettingsTransition.before.revision)) &&
  (record.action === "auth.methods.updated"
    ? record.actorType === "user" && record.actorUserId !== null
    : record.actorType === "system" && record.actorUserId === null));

type Version = z.infer<typeof versionSchema>;
type Dependencies = {
  account?: typeof getCurrentAccount;
  read?: (beforeRevision: number | null, limit: number) => Promise<unknown[]>;
};

async function readVersions(beforeRevision: number | null, limit: number): Promise<unknown[]> {
  const { connectToDatabase } = await import("../db");
  await connectToDatabase();
  const revisionFilter = beforeRevision === null
    ? { $type: "number" }
    : { $type: "number", $lt: beforeRevision };
  const records = await AuditEvent.find({
    action: { $in: ["auth.methods.updated", "auth.methods.bootstrapped"] },
    outcome: "success", targetType: "auth_method_settings", targetId: "primary",
    "authSettingsTransition.after.revision": revisionFilter,
  }).select({ _id: 0, action: 1, actorType: 1, actorUserId: 1, reason: 1, createdAt: 1, restoredFromRevision: 1, authSettingsTransition: 1 })
    .sort({ "authSettingsTransition.after.revision": -1 }).limit(limit).lean();
  return records.map((record) => ({
    ...record, actorUserId: record.actorUserId == null ? null : record.actorUserId.toString(),
  }));
}

function parseCursor(url: string): number | null | undefined {
  const params = new URL(url).searchParams;
  const keys = Array.from(params.keys());
  if (keys.length === 0) return null;
  if (keys.length !== 1 || keys[0] !== "beforeRevision") return undefined;
  const raw = params.get("beforeRevision");
  if (!raw || !/^[1-9][0-9]{0,15}$/.test(raw)) return undefined;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value >= 2 ? value : undefined;
}

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

/** The API returns recorded versions only, not inferred or reconstructed history. */
export function createAuthMethodHistoryHandler(deps: Dependencies = {}) {
  return async function GET(request: Request) {
    try {
      const account = await (deps.account ?? getCurrentAccount)();
      if (!account) return error("Authentication required.", 401);
      if (!hasCurrentPlatformRole(account, "admin")) return error("Administrator access required.", 403);
      const cursor = parseCursor(request.url);
      if (cursor === undefined) return error("Invalid history cursor.", 400);
      const records = await (deps.read ?? readVersions)(cursor, PAGE_SIZE + 1);
      if (!Array.isArray(records) || records.length > PAGE_SIZE + 1) throw new Error("Invalid history page");
      const versions: Version[] = [];
      let previous = cursor ?? Infinity;
      for (const record of records) {
        const parsed = versionSchema.parse(record);
        const revision = parsed.authSettingsTransition.after.revision;
        if (revision >= previous) throw new Error("Invalid history order");
        previous = revision;
        versions.push(parsed);
      }
      const items = versions.slice(0, PAGE_SIZE).map((version) => ({
        action: version.action,
        actorType: version.actorType,
        actorUserId: version.actorUserId,
        reason: version.reason,
        ...(version.restoredFromRevision !== undefined ? { restoredFromRevision: version.restoredFromRevision } : {}),
        createdAt: version.createdAt.toISOString(),
        before: version.authSettingsTransition.before,
        after: version.authSettingsTransition.after,
      }));
      return NextResponse.json({ data: {
        items,
        nextBeforeRevision: versions.length > PAGE_SIZE ? items[items.length - 1].after.revision : null,
      } }, { headers });
    } catch { return error("Authentication settings history is unavailable.", 503); }
  };
}
