"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { z } from "zod";

type AuthMethodId = "google" | "phone-otp" | "email-otp" | "apple";

type AuthMethodReadiness = {
  methodId: AuthMethodId;
  credentialsPresent: boolean;
  missingEnvironment: string[];
  integrationAvailable: boolean;
  canEnable: boolean;
  blockers: string[];
};

type AuthMethodEntry = {
  methodId: AuthMethodId;
  enabled: boolean;
  position: number;
  readiness: AuthMethodReadiness;
};

type SettingsData = {
  revision: number;
  methods: AuthMethodEntry[];
};

type ApiSuccess = { data: SettingsData };
type ApiError = { error?: string };

const METHOD_DETAILS: Record<AuthMethodId, { title: string; description: string }> = {
  google: {
    title: "Google OAuth",
    description: "Let customers sign in using their Google account.",
  },
  "phone-otp": {
    title: "Phone / SMS OTP",
    description: "Send a one-time verification code to a mobile number.",
  },
  "email-otp": {
    title: "Email OTP",
    description: "Send a one-time verification code to an email address.",
  },
  apple: {
    title: "Apple OAuth",
    description: "Let customers sign in using their Apple account.",
  },
};

const METHOD_IDS: AuthMethodId[] = ["google", "phone-otp", "email-otp", "apple"];

export function isValidChangeReason(reason: string): boolean {
  return reason.trim().length >= 8 && reason.trim().length <= 500;
}

export function buildAuthMethodPatchPayload(
  revision: number,
  methods: AuthMethodEntry[],
  changeReason: string,
  rollbackRevision?: number,
) {
  return {
    expectedRevision: revision,
    methods: [...methods]
      .sort((left, right) => left.position - right.position)
      .map(({ methodId, enabled, position }) => ({ methodId, enabled, position })),
    changeReason: changeReason.trim(),
    ...(rollbackRevision !== undefined ? { rollbackRevision } : {}),
  };
}

export function getAuthMethodErrorMessage(status: number, serverMessage?: string): string {
  if (status === 401) return "Your session has expired. Sign in again to continue.";
  if (status === 403) return "Administrator permission or fresh authentication is required. Start authentication again.";
  if (status === 429) return "Too many authentication attempts. Try again later.";
  if (status === 409) return "These settings changed elsewhere. The latest settings have been reloaded; review them before saving again.";
  if (status === 503) return "The server could not confirm the result. Refresh authentication settings to verify the current state before trying again.";
  if (status === 400) return serverMessage || "The settings were not accepted. Review your changes and try again.";
  return "The request could not be completed. No changes were confirmed.";
}

function isAuthMethodEntry(value: unknown): value is AuthMethodEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<AuthMethodEntry>;
  const readiness = entry.readiness;
  return (
    typeof entry.methodId === "string" &&
    METHOD_IDS.includes(entry.methodId as AuthMethodId) &&
    typeof entry.enabled === "boolean" &&
    Number.isInteger(entry.position) &&
    Boolean(readiness) &&
    readiness?.methodId === entry.methodId &&
    typeof readiness.credentialsPresent === "boolean" &&
    Array.isArray(readiness.missingEnvironment) &&
    readiness.missingEnvironment.every((item) => typeof item === "string") &&
    typeof readiness.integrationAvailable === "boolean" &&
    typeof readiness.canEnable === "boolean" &&
    Array.isArray(readiness.blockers) &&
    readiness.blockers.every((item) => typeof item === "string") &&
    (readiness.canEnable !== true ||
      (readiness.credentialsPresent === true &&
        readiness.integrationAvailable === true &&
        readiness.missingEnvironment.length === 0))
  );
}

function isSettingsData(value: unknown): value is SettingsData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<SettingsData>;
  if (!Number.isSafeInteger(data.revision) || (data.revision ?? 0) < 1) return false;
  if (!Array.isArray(data.methods) || data.methods.length !== METHOD_IDS.length) return false;
  if (!data.methods.every(isAuthMethodEntry)) return false;
  const ids = data.methods.map((entry) => entry.methodId);
  const positions = data.methods.map((entry) => entry.position);
  return (
    METHOD_IDS.every((id) => ids.includes(id)) &&
    new Set(ids).size === METHOD_IDS.length &&
    new Set(positions).size === METHOD_IDS.length &&
    positions.every((position) => Number.isInteger(position) && position >= 0 && position <= 100)
  );
}

async function readApiError(response: Response): Promise<string | undefined> {
  try {
    const payload = (await response.json()) as ApiError;
    return typeof payload.error === "string" ? payload.error : undefined;
  } catch {
    return undefined;
  }
}

export class AuthMethodRequestError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "AuthMethodRequestError";
  }
}

export async function getAuthMethodSettings(fetcher: typeof fetch = fetch): Promise<SettingsData> {
  const response = await fetcher("/api/admin/auth-methods", {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new AuthMethodRequestError(
      response.status,
      getAuthMethodErrorMessage(response.status, await readApiError(response)),
    );
  }
  const payload = (await response.json()) as ApiSuccess;
  if (!isSettingsData(payload.data)) {
    throw new Error("The server returned an unexpected settings response.");
  }
  return payload.data;
}

export async function patchAuthMethodSettings(
  revision: number,
  methods: AuthMethodEntry[],
  changeReason: string,
  fetcher: typeof fetch = fetch,
  rollbackRevision?: number,
): Promise<SettingsData> {
  if (!isValidChangeReason(changeReason)) {
    throw new Error("Enter a change reason between 8 and 500 characters.");
  }
  const response = await fetcher("/api/admin/auth-methods", {
    method: "PATCH",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(buildAuthMethodPatchPayload(revision, methods, changeReason, rollbackRevision)),
  });
  if (!response.ok) {
    throw new AuthMethodRequestError(
      response.status,
      getAuthMethodErrorMessage(response.status, await readApiError(response)),
    );
  }
  const payload = (await response.json()) as ApiSuccess;
  if (!isSettingsData(payload.data)) {
    throw new Error("The server returned an unexpected settings response.");
  }
  return payload.data;
}

const DRAFT_KEY = "manticore.auth-settings.draft.v1";
const DRAFT_LIFETIME = 300_000;
type DraftPayload = ReturnType<typeof buildAuthMethodPatchPayload>;

export function encodeStepUpDraft(payload: DraftPayload, now = Date.now()): string {
  return JSON.stringify({ payload, expiresAt: now + DRAFT_LIFETIME });
}

export function restoreStepUpDraft(raw: string, current: SettingsData, now = Date.now()) {
  try {
    if (raw.length > 8192) return null;
    const draft = JSON.parse(raw);
    if (!Number.isSafeInteger(draft.expiresAt) || draft.expiresAt <= now ||
        draft.expiresAt > now + DRAFT_LIFETIME || !draft.payload) return null;
    const { expectedRevision, methods, changeReason, rollbackRevision } = draft.payload;
    if (rollbackRevision !== undefined && (!Number.isSafeInteger(rollbackRevision) || rollbackRevision < 1 || rollbackRevision >= current.revision)) return null;
    if (expectedRevision !== current.revision || typeof changeReason !== "string" ||
        !isValidChangeReason(changeReason) || !Array.isArray(methods) || methods.length !== METHOD_IDS.length) return null;
    const restored: AuthMethodEntry[] = [];
    for (const method of current.methods) {
      const matches = methods.filter((entry: unknown) => entry && typeof entry === "object" &&
        (entry as { methodId?: unknown }).methodId === method.methodId);
      if (matches.length !== 1) return null;
      const candidate = matches[0];
      if (Object.keys(candidate).sort().join(",") !== "enabled,methodId,position" ||
          typeof candidate.enabled !== "boolean" || !Number.isInteger(candidate.position) ||
          candidate.position < 0 || candidate.position > 100 ||
          (candidate.enabled && !method.readiness.canEnable)) return null;
      restored.push({ ...method, enabled: candidate.enabled, position: candidate.position });
    }
    if (new Set(restored.map((method) => method.position)).size !== METHOD_IDS.length) return null;
    return { settings: { revision: current.revision, methods: restored }, changeReason: changeReason.trim(), ...(rollbackRevision !== undefined ? { rollbackRevision: rollbackRevision as number } : {}) };
  } catch { return null; }
}

export async function beginAuthMethodStepUp(payload: DraftPayload, fetcher: typeof fetch = fetch): Promise<string> {
  const response = await fetcher("/api/admin/auth-methods/step-up", {
    method: "POST", cache: "no-store", credentials: "same-origin",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new AuthMethodRequestError(response.status,
    getAuthMethodErrorMessage(response.status, await readApiError(response)));
  const result = await response.json();
  if (typeof result?.data?.authorizationUrl !== "string") throw new Error("Invalid authorization destination");
  const url = new URL(result.data.authorizationUrl);
  if (url.origin !== "https://accounts.google.com" || url.pathname !== "/o/oauth2/v2/auth" ||
      url.username || url.password || url.hash) throw new Error("Invalid authorization destination");
  return url.toString();
}

const revisionSchema = z.number().int().min(1).max(Number.MAX_SAFE_INTEGER);
const positionSchema = z.number().int().min(0).max(100);
const methodIdSchema = z.enum(["google", "phone-otp", "email-otp", "apple"]);
const plainMethodSchema = z.object({ methodId: methodIdSchema, enabled: z.boolean(), position: positionSchema }).strict();
const versionSchema = z.object({ revision: revisionSchema, methods: z.array(plainMethodSchema).length(4) }).strict()
  .refine((version) => new Set(version.methods.map((m) => m.methodId)).size === 4 &&
    new Set(version.methods.map((m) => m.position)).size === 4);
const historyItemSchema = z.object({
  action: z.enum(["auth.methods.updated", "auth.methods.bootstrapped"]),
  actorType: z.enum(["user", "system"]), actorUserId: z.string().regex(/^[a-f0-9]{24}$/).nullable(),
  reason: z.string().min(8).max(500), createdAt: z.iso.datetime(),
  before: versionSchema, after: versionSchema, restoredFromRevision: revisionSchema.optional(),
}).strict().refine((item) => item.after.revision === item.before.revision + 1 &&
  (item.action === "auth.methods.updated" ? item.actorType === "user" && item.actorUserId !== null : item.actorType === "system" && item.actorUserId === null) &&
  (item.restoredFromRevision === undefined || (item.action === "auth.methods.updated" && item.restoredFromRevision < item.before.revision)));
const historySchema = z.object({ data: z.object({
  items: z.array(historyItemSchema).max(20), nextBeforeRevision: revisionSchema.nullable(),
}).strict() }).strict();
type HistoryItem = z.infer<typeof historyItemSchema>;
type RecordedVersion = z.infer<typeof versionSchema>;

export async function getAuthMethodHistory(cursor: number | null = null, fetcher: typeof fetch = fetch) {
  if (cursor !== null && (!Number.isSafeInteger(cursor) || cursor < 2)) throw new Error("Invalid history cursor");
  const response = await fetcher("/api/admin/auth-methods/history" + (cursor === null ? "" : "?beforeRevision=" + cursor), {
    method: "GET", credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new AuthMethodRequestError(response.status, getAuthMethodErrorMessage(response.status));
  const { data } = historySchema.parse(await response.json());
  let previous = cursor ?? Infinity;
  for (const item of data.items) {
    if (item.after.revision >= previous) throw new Error("Invalid history order");
    previous = item.after.revision;
  }
  if (data.nextBeforeRevision !== null && (data.items.length !== 20 || data.nextBeforeRevision !== previous)) throw new Error("Invalid history cursor");
  return data;
}

export function selectRecordedVersion(current: SettingsData, version: RecordedVersion): SettingsData | null {
  if (!versionSchema.safeParse(version).success || version.revision >= current.revision) return null;
  const methods = current.methods.map((method) => {
    const recorded = version.methods.find((item) => item.methodId === method.methodId);
    if (!recorded || (recorded.enabled && !method.readiness.canEnable)) return null;
    return { ...method, ...recorded };
  });
  if (methods.some((method) => method === null)) return null;
  return { revision: current.revision, methods: methods as AuthMethodEntry[] };
}

const previewStateSchema = z.object({ enabled: z.boolean(), position: positionSchema, available: z.boolean() }).strict();
const previewSchema = z.object({ data: z.object({
  currentRevision: revisionSchema, proposedRevision: revisionSchema, requiresFreshAuthentication: z.literal(true),
  rollbackRevision: revisionSchema.optional(),
  changes: z.array(z.object({ methodId: methodIdSchema, before: previewStateSchema, after: previewStateSchema, changed: z.boolean() }).strict()).length(4),
}).strict() }).strict();
type Preview = z.infer<typeof previewSchema>["data"];

export async function previewAuthMethodSettings(payload: DraftPayload, current: SettingsData, fetcher: typeof fetch = fetch): Promise<Preview> {
  const response = await fetcher("/api/admin/auth-methods/preview", {
    method: "POST", credentials: "same-origin", cache: "no-store",
    headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  if (!response.ok) throw new AuthMethodRequestError(response.status, getAuthMethodErrorMessage(response.status, await readApiError(response)));
  const { data } = previewSchema.parse(await response.json());
  if (data.currentRevision !== current.revision || data.currentRevision !== payload.expectedRevision ||
      data.proposedRevision !== data.currentRevision + 1 || data.rollbackRevision !== payload.rollbackRevision ||
      new Set(data.changes.map((change) => change.methodId)).size !== 4) throw new Error("Unexpected preview revision");
  for (const change of data.changes) {
    const before = current.methods.find((method) => method.methodId === change.methodId);
    const after = payload.methods.find((method) => method.methodId === change.methodId);
    if (!before || !after || change.before.enabled !== before.enabled || change.before.position !== before.position ||
      change.after.enabled !== after.enabled || change.after.position !== after.position ||
      change.before.available !== (before.enabled && before.readiness.canEnable) ||
      change.after.available !== (after.enabled && before.readiness.canEnable) ||
      change.changed !== (before.enabled !== after.enabled || before.position !== after.position)) throw new Error("Unexpected preview changes");
  }
  return data;
}

export function isAuthMethodEditingDisabled(refreshing: boolean, saving: boolean): boolean {
  return refreshing || saving;
}

export function isAuthMethodToggleDisabled(
  enabled: boolean,
  canEnable: boolean,
  saving: boolean,
  refreshing = false,
): boolean {
  return isAuthMethodEditingDisabled(refreshing, saving) || (!enabled && !canEnable);
}

export async function saveAndRefreshAuthMethodSettings(
  revision: number,
  methods: AuthMethodEntry[],
  changeReason: string,
  fetcher: typeof fetch = fetch,
  rollbackRevision?: number,
): Promise<{ settings: SettingsData; conflict: boolean }> {
  try {
    return {
      settings: await patchAuthMethodSettings(revision, methods, changeReason, fetcher, rollbackRevision),
      conflict: false,
    };
  } catch (error) {
    if (!(error instanceof AuthMethodRequestError) || error.status !== 409) throw error;
    return {
      settings: await getAuthMethodSettings(fetcher),
      conflict: true,
    };
  }
}

export function AuthMethodSettings() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [originalSnapshot, setOriginalSnapshot] = useState("");
  const [changeReason, setChangeReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [rollbackRevision, setRollbackRevision] = useState<number | undefined>();
  const [preview, setPreview] = useState<{ key: string; data: Preview } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number | null>(null);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadSettings = useCallback(async (conflict = false, returning = false) => {
    setLoading(true);
    setPreview(null);
    setRollbackRevision(undefined);
    setHistory([]);
    setHistoryLoaded(false);
    setHistoryCursor(null);
    setError("");
    try {
      const data = await getAuthMethodSettings();
      setSettings(data);
      setOriginalSnapshot(JSON.stringify(data));
      setChangeReason("");
      setConfirming(false);
      const url = new URL(window.location.href);
      const result = returning ? url.searchParams.get("stepUp") : null;
      let raw: string | null = null;
      try {
        raw = window.sessionStorage.getItem(DRAFT_KEY);
        window.sessionStorage.removeItem(DRAFT_KEY);
      } catch { /* No storage means no restored draft. */ }
      if (url.searchParams.has("stepUp")) {
        url.searchParams.delete("stepUp");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
      if (result === "success" && raw) {
        const restored = restoreStepUpDraft(raw, data);
        if (restored) {
          const payload = buildAuthMethodPatchPayload(data.revision, restored.settings.methods, restored.changeReason, restored.rollbackRevision);
          const checked = await previewAuthMethodSettings(payload, data);
          setPreview({ key: JSON.stringify(payload), data: checked });
          setRollbackRevision(restored.rollbackRevision);
          setSettings(restored.settings);
          setChangeReason(restored.changeReason);
          setConfirming(true);
          setNotice("Review the restored changes and confirm the save. The server will verify fresh authentication.");
          return;
        }
      }
      if (result !== null) {
        setNotice("Authentication or draft restoration could not be confirmed. Review the current settings and start again.");
      } else if (conflict) {
        setNotice("Latest settings loaded. Review the current values and make your changes again.");
      } else {
        setNotice("");
      }
    } catch (caught) {
      setError(caught instanceof AuthMethodRequestError
        ? caught.message
        : "Could not load authentication settings. Check your connection and retry.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void loadSettings(false, true);
    }, 0);
    return () => window.clearTimeout(initialLoad);
  }, [loadSettings]);

  const isDirty = useMemo(
    () => settings !== null && JSON.stringify(settings) !== originalSnapshot,
    [settings, originalSnapshot],
  );
  const reasonValid = isValidChangeReason(changeReason);
  const editingDisabled = isAuthMethodEditingDisabled(loading, saving || historyLoading);
  const draftLocked = editingDisabled || confirming || rollbackRevision !== undefined;
  const command = settings ? buildAuthMethodPatchPayload(settings.revision, settings.methods, changeReason, rollbackRevision) : null;
  const commandKey = JSON.stringify(command);
  const validPreview = preview?.key === commandKey ? preview.data : null;
  const hasChange = isDirty || rollbackRevision !== undefined;

  function updateMethod(methodId: AuthMethodId, update: Partial<Pick<AuthMethodEntry, "enabled">>) {
    setSettings((current) => current
      ? { ...current, methods: current.methods.map((entry) => entry.methodId === methodId ? { ...entry, ...update } : entry) }
      : current);
    setNotice("");
  }

  function moveMethod(methodId: AuthMethodId, direction: -1 | 1) {
    setSettings((current) => {
      if (!current) return current;
      const ordered = [...current.methods].sort((left, right) => left.position - right.position);
      const index = ordered.findIndex((entry) => entry.methodId === methodId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= ordered.length) return current;
      const first = ordered[index];
      const second = ordered[target];
      return {
        ...current,
        methods: current.methods.map((entry) => {
          if (entry.methodId === first.methodId) return { ...entry, position: second.position };
          if (entry.methodId === second.methodId) return { ...entry, position: first.position };
          return entry;
        }),
      };
    });
    setNotice("");
  }

  async function loadHistory(more = false) {
    if (editingDisabled || confirming || (more && historyCursor === null)) return;
    setHistoryLoading(true);
    setError("");
    try {
      const page = await getAuthMethodHistory(more ? historyCursor : null);
      setHistory((previous) => more ? [...previous, ...page.items] : page.items);
      setHistoryCursor(page.nextBeforeRevision);
      setHistoryLoaded(true);
    } catch { setError("Could not load recorded authentication history."); }
    finally { setHistoryLoading(false); }
  }

  function chooseVersion(version: RecordedVersion) {
    if (!settings || editingDisabled || confirming || hasChange) return;
    const restored = selectRecordedVersion(settings, version);
    if (!restored) { setError("This historical version cannot be restored under current provider readiness."); return; }
    setSettings(restored);
    setRollbackRevision(version.revision);
    setChangeReason("");
    setPreview(null);
    setError("");
    setNotice("Review the selected historical settings, enter a reason and preview before restoring.");
  }

  async function saveSettings() {
    if (!settings || !command || !hasChange || !reasonValid || editingDisabled) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (!validPreview) {
        setPreview({ key: commandKey, data: await previewAuthMethodSettings(command, JSON.parse(originalSnapshot) as SettingsData) });
        return;
      }
      if (!confirming) {
        const payload = command;
        window.sessionStorage.setItem(DRAFT_KEY, encodeStepUpDraft(payload));
        const destination = await beginAuthMethodStepUp(payload);
        window.location.assign(destination);
        return;
      }
      const result = await saveAndRefreshAuthMethodSettings(
        settings.revision,
        settings.methods,
        changeReason,
        fetch,
        rollbackRevision,
      );
      setConfirming(false);
      setRollbackRevision(undefined);
      setPreview(null);
      setHistory([]);
      setHistoryLoaded(false);
      setHistoryCursor(null);
      setSettings(result.settings);
      setOriginalSnapshot(JSON.stringify(result.settings));
      setChangeReason("");
      if (result.conflict) {
        setNotice("A newer settings revision was detected. Latest settings loaded; review them before saving again.");
      } else {
        setNotice("Authentication settings saved. The server confirmed the new revision.");
      }
    } catch (caught) {
      setConfirming(false);
      setPreview(null);
      if (caught instanceof AuthMethodRequestError && caught.status === 409) {
        await loadSettings(true);
        return;
      }
      try { window.sessionStorage.removeItem(DRAFT_KEY); } catch { /* Ignore unavailable storage. */ }
      setError(caught instanceof AuthMethodRequestError
        ? caught.message
        : "Authentication or the save could not be confirmed. Reload settings before trying again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading && !settings) {
    return (
      <section aria-labelledby="auth-settings-title" className="rounded-xl border border-[var(--line)] bg-white p-6">
        <h2 id="auth-settings-title" className="text-lg font-semibold text-[var(--ink)]">Sign-in methods</h2>
        <p className="mt-3 text-sm text-[var(--muted)]" role="status" aria-live="polite">Loading current authentication settings…</p>
      </section>
    );
  }

  if (!settings) {
    return (
      <section aria-labelledby="auth-settings-title" className="rounded-xl border border-[var(--line)] bg-white p-6">
        <h2 id="auth-settings-title" className="text-lg font-semibold text-[var(--ink)]">Sign-in methods</h2>
        <p className="mt-3 text-sm text-red-700" role="alert">{error || "Authentication settings could not be loaded."}</p>
        <button type="button" onClick={() => void loadSettings()} className="mt-4 min-h-10 rounded-md border border-[var(--line)] px-4 text-sm font-semibold text-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">
          Retry
        </button>
      </section>
    );
  }

  const orderedMethods = [...settings.methods].sort((left, right) => left.position - right.position);

  return (
    <section aria-labelledby="auth-settings-title" aria-busy={loading || undefined} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="auth-settings-title" className="text-xl font-semibold text-[var(--ink)]">Sign-in methods</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Four supported methods · Settings revision {settings.revision}</p>
        </div>
        <button type="button" onClick={() => void loadSettings()} disabled={loading || saving} className="min-h-10 rounded-md border border-[var(--line)] bg-white px-4 text-sm font-semibold text-[var(--green)] transition hover:border-[var(--green)] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {loading && <p className="text-sm text-[var(--muted)]" role="status" aria-live="polite">Refreshing current authentication settings. Editing is temporarily unavailable.</p>}
      {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      {notice && <p className="rounded-lg border border-[var(--line)] bg-[var(--sage)] p-3 text-sm text-[var(--green)]" role="status" aria-live="polite">{notice}</p>}

      <div className="space-y-3">
        {orderedMethods.map((method, index) => {
          const details = METHOD_DETAILS[method.methodId];
          const blocked = !method.readiness.canEnable;
          const unavailable = !method.readiness.integrationAvailable;
          const toggleDisabled = isAuthMethodToggleDisabled(method.enabled, method.readiness.canEnable, draftLocked, loading);
          return (
            <article key={method.methodId} className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[var(--ink)]">{details.title}</h3>
                    <span className={method.enabled ? "rounded-full bg-[var(--sage)] px-2.5 py-1 text-xs font-semibold text-[var(--green)]" : "rounded-full border border-[var(--line)] px-2.5 py-1 text-xs font-semibold text-[var(--muted)]"}>
                      {method.enabled ? "Enabled" : "Disabled"}
                    </span>
                    {unavailable && <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">Integration unavailable</span>}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{details.description}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
                    <span>Credentials present: {method.readiness.credentialsPresent ? "Yes" : "No"}</span>
                    <span>Integration available: {method.readiness.integrationAvailable ? "Yes" : "No"}</span>
                    <span>Server permits enablement: {method.readiness.canEnable ? "Yes" : "No"}</span>
                  </div>
                </div>
                <label className="inline-flex min-h-11 shrink-0 items-center gap-3 text-sm font-semibold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={method.enabled}
                    disabled={toggleDisabled}
                    onChange={(event) => updateMethod(method.methodId, { enabled: event.target.checked })}
                    className="h-4 w-4 accent-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)] disabled:cursor-not-allowed"
                  />
                  Offer this method
                </label>
              </div>

              {blocked && (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  {method.enabled ? "This method is currently not ready. Disable it until the server reports that it can be enabled." : "Enablement is blocked until the server reports that this method is ready."}
                </p>
              )}
              {method.readiness.blockers.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">
                  {method.readiness.blockers.map((blocker) => <li key={blocker}>{blocker}</li>)}
                </ul>
              )}
              {method.readiness.missingEnvironment.length > 0 && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-medium text-[var(--green)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">
                    Missing configuration names ({method.readiness.missingEnvironment.length})
                  </summary>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[var(--muted)]">
                    {method.readiness.missingEnvironment.map((name) => <li key={name}><code>{name}</code></li>)}
                  </ul>
                </details>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3">
                <span className="text-xs font-medium text-[var(--muted)]">Display order: {index + 1}</span>
                <div className="flex gap-2">
                  <button type="button" aria-label={`Move ${details.title} up`} disabled={draftLocked || index === 0} onClick={() => moveMethod(method.methodId, -1)} className="min-h-9 rounded-md border border-[var(--line)] px-3 text-sm text-[var(--green)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">Move up</button>
                  <button type="button" aria-label={`Move ${details.title} down`} disabled={draftLocked || index === orderedMethods.length - 1} onClick={() => moveMethod(method.methodId, 1)} className="min-h-9 rounded-md border border-[var(--line)] px-3 text-sm text-[var(--green)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">Move down</button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--line)] bg-white p-5 sm:p-6">
        <label htmlFor="auth-change-reason" className="block text-sm font-semibold text-[var(--ink)]">
          Reason for this change <span aria-hidden="true">*</span>
        </label>
        <p className="mt-1 text-sm text-[var(--muted)]">Required for the administrative audit record (8–500 characters). Do not include passwords or secrets.</p>
        <textarea
          id="auth-change-reason"
          value={changeReason}
          maxLength={500}
          rows={3}
          onChange={(event) => setChangeReason(event.target.value)}
          placeholder="Explain why these authentication settings are changing"
          disabled={editingDisabled || confirming}
          aria-describedby="auth-change-reason-help"
          className="mt-3 w-full rounded-md border border-[var(--line)] bg-white p-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--green)] focus:ring-2 focus:ring-[var(--sage)] disabled:opacity-60"
        />
        <div id="auth-change-reason-help" className="mt-1 flex justify-between gap-3 text-xs text-[var(--muted)]">
          <span>{changeReason.trim().length < 8 ? "Enter at least 8 non-space characters." : "Reason meets the minimum length."}</span>
          <span>{changeReason.length}/500</span>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--muted)]">{hasChange ? "Unsaved changes" : "No unsaved changes"}</p>
          <div className="flex gap-2">
            <button type="button" disabled={!hasChange || editingDisabled} onClick={() => {
              setConfirming(false);
              setRollbackRevision(undefined);
              setPreview(null);
              try { window.sessionStorage.removeItem(DRAFT_KEY); } catch { /* Ignore unavailable storage. */ }
              setSettings(JSON.parse(originalSnapshot) as SettingsData);
              setChangeReason("");
              setError("");
              setNotice("");
            }} className="min-h-11 rounded-md border border-[var(--line)] px-4 text-sm font-semibold text-[var(--muted)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">
              Cancel
            </button>
            <button type="button" disabled={!hasChange || !reasonValid || editingDisabled} onClick={() => void saveSettings()} className="min-h-11 rounded-md bg-[var(--green)] px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green)]">
              {saving ? "Processing…" : !validPreview ? "Preview changes" : confirming ? "Confirm and save" : "Verify identity to save"}
            </button>
          </div>
        </div>
      </div>
      {rollbackRevision !== undefined && <p role="status" className="text-sm font-medium">Restoring recorded revision {rollbackRevision} as a new revision. Cancel to edit individual methods.</p>}
      {validPreview && <div className="rounded-xl border border-[var(--line)] bg-white p-5 space-y-3" aria-label="Server-validated preview">
        <h3 className="font-semibold">Preview: revision {validPreview.currentRevision} → {validPreview.proposedRevision}</h3>
        <p className="text-sm">Review the proposed changes before confirming. Fresh authentication is required.</p>
        {validPreview.changes.map((change) => <p key={change.methodId} className="text-sm">
          {METHOD_DETAILS[change.methodId].title}: {change.before.enabled ? "Enabled" : "Disabled"} → {change.after.enabled ? "Enabled" : "Disabled"}; order {change.before.position} → {change.after.position}; available {change.after.available ? "Yes" : "No"}
        </p>)}
      </div>}
      <div className="rounded-xl border border-[var(--line)] bg-white p-5 space-y-3">
        <h3 className="font-semibold">Recorded version history</h3>
        <p className="text-sm text-[var(--muted)]">Restore an older recorded configuration only after preview and fresh authentication. History is preserved.</p>
        <button type="button" disabled={editingDisabled || confirming} onClick={() => void loadHistory()} className="min-h-10 rounded-md border px-4 text-sm">{historyLoading ? "Loading…" : "Load history"}</button>
        {historyLoaded && history.length === 0 && <p className="text-sm">No recorded versions.</p>}
        {history.map((item) => <article key={item.after.revision} className="border-t pt-3 space-y-2">
          <p className="font-medium text-sm">Revision {item.before.revision} → {item.after.revision} · {item.actorType === "system" ? "System" : item.actorUserId}</p>
          <p className="text-xs">{item.createdAt} · {item.reason}</p>
          {item.restoredFromRevision !== undefined && <p className="text-xs">Restored from revision {item.restoredFromRevision}</p>}
          <div className="flex flex-wrap gap-2">
            {[item.before, item.after].map((version) => <button key={version.revision} type="button"
              disabled={editingDisabled || confirming || hasChange || selectRecordedVersion(settings, version) === null}
              onClick={() => chooseVersion(version)} className="min-h-10 rounded-md border px-3 text-sm disabled:opacity-40">Restore revision {version.revision}</button>)}
          </div>
        </article>)}
        {historyCursor !== null && <button type="button" disabled={editingDisabled || confirming} onClick={() => void loadHistory(true)} className="min-h-10 rounded-md border px-4 text-sm">Load older versions</button>}
      </div>
      <p className="text-xs leading-5 text-[var(--muted)]">
        Sensitive changes require fresh Google authentication followed by explicit confirmation. If re-authentication is unavailable, settings cannot be saved. The server is authoritative for provider readiness and permission to enable a method. Phone and email OTP cannot be enabled until their delivery and verification integrations are implemented. Saving a setting does not configure provider credentials.
      </p>
    </section>
  );
}
