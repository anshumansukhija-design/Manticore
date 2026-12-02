import {
  AUTH_METHOD_IDS,
  type AuthMethodId,
} from "../models/auth-method-settings";
import {
  canAccessPlatformRole,
  type AccountStatus,
  type TrustedAccessGrant,
} from "./authorization-policy";
import type { AuthMethodReadiness } from "./auth-method-readiness";

export type AuthMethodSettingsEntry = {
  methodId: AuthMethodId;
  enabled: boolean;
  position: number;
};

export type AuthMethodSettingsCommand = {
  expectedRevision: number;
  rollbackRevision?: number;
  update: {
    $set: {
      methods: AuthMethodSettingsEntry[];
      revision: number;
      updatedBy: string;
      changeReason: string;
    };
  };
};

const objectIdPattern = /^[a-f0-9]{24}$/i;
const allowedMethodIds = new Set<string>(AUTH_METHOD_IDS);
const allowedEntryKeys = new Set(["methodId", "enabled", "position"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && objectIdPattern.test(value.trim());
}

function hasStrictEntryShape(value: unknown): value is AuthMethodSettingsEntry {
  if (!isRecord(value)) return false;
  const keys = Object.keys(value);
  return (
    keys.length === allowedEntryKeys.size &&
    keys.every((key) => allowedEntryKeys.has(key)) &&
    typeof value.methodId === "string" &&
    allowedMethodIds.has(value.methodId) &&
    typeof value.enabled === "boolean" &&
    typeof value.position === "number" &&
    Number.isInteger(value.position) &&
    value.position >= 0 &&
    value.position <= 100
  );
}


function isValidReadinessCatalogue(
  readiness: readonly AuthMethodReadiness[] | null | undefined,
): readiness is readonly AuthMethodReadiness[] {
  if (!Array.isArray(readiness) || readiness.length !== AUTH_METHOD_IDS.length) {
    return false;
  }

  const seen = new Set<string>();
  const expectedKeys = new Set([
    "methodId",
    "credentialsPresent",
    "missingEnvironment",
    "integrationAvailable",
    "canEnable",
    "blockers",
  ]);

  for (const item of readiness) {
    if (!isRecord(item)) return false;
    const keys = Object.keys(item);
    if (
      keys.length !== expectedKeys.size ||
      !keys.every((key) => expectedKeys.has(key)) ||
      typeof item.methodId !== "string" ||
      !allowedMethodIds.has(item.methodId) ||
      seen.has(item.methodId) ||
      typeof item.credentialsPresent !== "boolean" ||
      typeof item.integrationAvailable !== "boolean" ||
      typeof item.canEnable !== "boolean" ||
      !Array.isArray(item.missingEnvironment) ||
      !item.missingEnvironment.every((name) => typeof name === "string") ||
      !Array.isArray(item.blockers) ||
      !item.blockers.every((blocker) => typeof blocker === "string"
      )
    ) {
      return false;
    }

    if (
      item.canEnable === true &&
      (
        item.credentialsPresent !== true ||
        item.integrationAvailable !== true ||
        item.missingEnvironment.length !== 0
      )
    ) {
      return false;
    }

    seen.add(item.methodId);
  }

  return AUTH_METHOD_IDS.every((methodId) => seen.has(methodId));
}

function readinessAllowsEnable(
  methodId: AuthMethodId,
  readiness: readonly AuthMethodReadiness[] | null | undefined,
): boolean {
  if (!Array.isArray(readiness)) return false;
  const matching = readiness.filter((item) => item?.methodId === methodId);
  if (matching.length !== 1) return false;

  const item = matching[0];
  return (
    item.canEnable === true &&
    item.integrationAvailable === true &&
    item.credentialsPresent === true &&
    Array.isArray(item.missingEnvironment) &&
    item.missingEnvironment.length === 0
  );
}

/**
 * Build a revision-checked admin settings update from trusted server context.
 * This pure command does not authenticate, persist, or write the audit event.
 */
export function buildAuthMethodSettingsCommand(input: {
  accountStatus: AccountStatus | string | null | undefined;
  adminUserId: string;
  grants: readonly TrustedAccessGrant[] | null | undefined;
  currentRevision: number;
  expectedRevision: number;
  methods: unknown;
  readiness: readonly AuthMethodReadiness[] | null | undefined;
  changeReason: string;
  rollbackRevision?: number;
}): AuthMethodSettingsCommand | null {
  if (!isObjectId(input.adminUserId)) return null;
  if (
    !canAccessPlatformRole({
      accountStatus: input.accountStatus,
      userId: input.adminUserId,
      requiredRole: "admin",
      grants: input.grants,
    })
  ) return null;

  if (
    !Number.isInteger(input.currentRevision) ||
    input.currentRevision < 1 ||
    !Number.isInteger(input.expectedRevision) ||
    input.expectedRevision !== input.currentRevision ||
    input.currentRevision >= Number.MAX_SAFE_INTEGER
  ) return null;

  if (input.rollbackRevision !== undefined && (!Number.isSafeInteger(input.rollbackRevision) ||
      input.rollbackRevision < 1 || input.rollbackRevision >= input.currentRevision)) return null;

  const reason = typeof input.changeReason === "string"
    ? input.changeReason.trim()
    : "";
  if (reason.length < 8 || reason.length > 500) return null;

  if (!isValidReadinessCatalogue(input.readiness)) return null;

  if (!Array.isArray(input.methods) || input.methods.length !== AUTH_METHOD_IDS.length) {
    return null;
  }

  const entries: AuthMethodSettingsEntry[] = [];
  const seenMethods = new Set<string>();
  const seenPositions = new Set<number>();

  for (const candidate of input.methods) {
    if (!hasStrictEntryShape(candidate)) return null;
    if (seenMethods.has(candidate.methodId) || seenPositions.has(candidate.position)) {
      return null;
    }
    if (candidate.enabled && !readinessAllowsEnable(candidate.methodId, input.readiness)) {
      return null;
    }

    seenMethods.add(candidate.methodId);
    seenPositions.add(candidate.position);
    entries.push({
      methodId: candidate.methodId,
      enabled: candidate.enabled,
      position: candidate.position,
    });
  }

  if (AUTH_METHOD_IDS.some((methodId) => !seenMethods.has(methodId))) return null;

  entries.sort((left, right) => left.position - right.position);

  return {
    expectedRevision: input.expectedRevision,
    ...(input.rollbackRevision !== undefined ? { rollbackRevision: input.rollbackRevision } : {}),
    update: {
      $set: {
        methods: entries,
        revision: input.expectedRevision + 1,
        updatedBy: input.adminUserId.trim().toLowerCase(),
        changeReason: reason,
      },
    },
  };
}
