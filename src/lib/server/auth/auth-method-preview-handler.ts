import "server-only";

import { NextResponse } from "next/server";
import { z } from "zod";
import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import { buildAuthMethodSettingsCommand } from "./auth-method-settings-command";
import { getAuthMethodReadiness } from "./auth-method-readiness";
import { getCurrentAccount, hasCurrentPlatformRole } from "./current-account";
import { getAuthMethodSettingsSnapshot, matchesRecordedAuthMethodRevision, readRecordedAuthMethodRevision } from "../services/auth-method-settings-service";
import { configuredStepUpOrigin, isSameOriginStepUpMutation } from "./admin-step-up-http";
import { boundedJson } from "./admin-step-up-route-handlers";

const inputSchema = z.object({
  expectedRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(z.unknown()).length(AUTH_METHOD_IDS.length),
  changeReason: z.string().trim().min(8).max(500),
  rollbackRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
}).strict();

const headers = { "Cache-Control": "no-store" };
function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers });
}

type Dependencies = {
  account?: typeof getCurrentAccount;
  snapshot?: typeof getAuthMethodSettingsSnapshot;
  recorded?: typeof readRecordedAuthMethodRevision;
  readiness?: typeof getAuthMethodReadiness;
  origin?: typeof configuredStepUpOrigin;
};

/** Read-only preview. An accepted preview never authorizes a settings update. */
export function createAuthMethodPreviewHandler(deps: Dependencies = {}) {
  return async function POST(request: Request) {
    const origin = (deps.origin ?? configuredStepUpOrigin)();
    if (!isSameOriginStepUpMutation(request, origin)) return error("Invalid request origin.", 403);
    try {
      const admin = await (deps.account ?? getCurrentAccount)();
      if (!admin) return error("Authentication required.", 401);
      if (!hasCurrentPlatformRole(admin, "admin")) return error("Administrator access required.", 403);
      let input: unknown;
      try { input = await boundedJson(request); }
      catch { return error("Invalid preview request.", 400); }
      const parsed = inputSchema.safeParse(input);
      if (!parsed.success) return error("Invalid preview request.", 400);
      const current = await (deps.snapshot ?? getAuthMethodSettingsSnapshot)();
      if (!current.ok) return error("Authentication settings are unavailable.", 503);
      if (current.snapshot.revision !== parsed.data.expectedRevision) {
        return error("Settings changed. Refresh before previewing again.", 409);
      }
      const readiness = (deps.readiness ?? getAuthMethodReadiness)();
      const command = buildAuthMethodSettingsCommand({
        ...parsed.data, accountStatus: admin.status, adminUserId: admin.id,
        grants: admin.grants, currentRevision: current.snapshot.revision, readiness,
      });
      if (!command) return error("Proposed changes violate settings or readiness requirements.", 400);
      if (command.rollbackRevision !== undefined && !matchesRecordedAuthMethodRevision(command,
        await (deps.recorded ?? readRecordedAuthMethodRevision)(command.rollbackRevision))) {
        return error("Proposed rollback does not match a recorded revision.", 400);
      }
      const changes = command.update.$set.methods.map((after) => {
        const before = current.snapshot.methods.find((method) => method.methodId === after.methodId);
        const ready = readiness.find((item) => item.methodId === after.methodId);
        if (!before || !ready) throw new Error("Invalid settings catalogue");
        return {
          methodId: after.methodId,
          before: { enabled: before.enabled, position: before.position, available: before.enabled && ready.canEnable },
          after: { enabled: after.enabled, position: after.position, available: after.enabled && ready.canEnable },
          changed: before.enabled !== after.enabled || before.position !== after.position,
        };
      });
      return NextResponse.json({ data: {
        currentRevision: command.expectedRevision,
        proposedRevision: command.update.$set.revision,
        changes,
        requiresFreshAuthentication: true,
        ...(command.rollbackRevision !== undefined ? { rollbackRevision: command.rollbackRevision } : {}),
      } }, { headers });
    } catch { return error("Authentication settings are unavailable.", 503); }
  };
}
