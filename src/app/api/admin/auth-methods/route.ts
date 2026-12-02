import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { boundedJson } from "@/lib/server/auth/admin-step-up-route-handlers";
import { configuredStepUpOrigin, isSameOriginStepUpMutation, STEP_UP_PROOF_COOKIE, stepUpCookieOptions } from "@/lib/server/auth/admin-step-up-http";
import { z } from "zod";
import {
  AUTH_METHOD_IDS,
} from "@/lib/server/models/auth-method-settings";
import {
  getAuthMethodSettingsSnapshot,
  updateAuthMethodSettings,
  type AuthMethodSettingsSnapshotResult,
  type AuthMethodSettingsUpdateResult,
} from "@/lib/server/services/auth-method-settings-service";
import {
  getAuthMethodReadiness,
  type AuthMethodReadiness,
} from "@/lib/server/auth/auth-method-readiness";
import {
  getCurrentAccount,
  hasCurrentPlatformRole,
  type CurrentAccount,
} from "@/lib/server/auth/current-account";

const methodInputSchema = z.object({
  methodId: z.enum(AUTH_METHOD_IDS),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(100),
}).strict();

const patchInputSchema = z.object({
  expectedRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  methods: z.array(methodInputSchema).length(AUTH_METHOD_IDS.length),
  changeReason: z.string().trim().min(8).max(500),
  rollbackRevision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER).optional(),
}).strict().superRefine((input, context) => {
  const ids = input.methods.map((entry) => entry.methodId);
  const positions = input.methods.map((entry) => entry.position);
  if (new Set(ids).size !== AUTH_METHOD_IDS.length ||
      !AUTH_METHOD_IDS.every((id) => ids.includes(id))) {
    context.addIssue({ code: "custom", message: "Methods must contain each approved ID once" });
  }
  if (new Set(positions).size !== AUTH_METHOD_IDS.length) {
    context.addIssue({ code: "custom", message: "Method positions must be unique" });
  }
});

const readinessSchema = z.object({
  methodId: z.enum(AUTH_METHOD_IDS),
  credentialsPresent: z.boolean(),
  missingEnvironment: z.array(z.string()),
  integrationAvailable: z.boolean(),
  canEnable: z.boolean(),
  blockers: z.array(z.string()),
}).strict();

const readinessCatalogueSchema = z.array(readinessSchema)
  .length(AUTH_METHOD_IDS.length)
  .superRefine((items, context) => {
    const ids = items.map((item) => item.methodId);
    if (new Set(ids).size !== AUTH_METHOD_IDS.length ||
        !AUTH_METHOD_IDS.every((id) => ids.includes(id))) {
      context.addIssue({ code: "custom", message: "Invalid readiness catalogue" });
    }
  });

const responseMethodsSchema = z.array(z.object({
  methodId: z.enum(AUTH_METHOD_IDS),
  enabled: z.boolean(),
  position: z.number().int().min(0).max(100),
  readiness: readinessSchema,
}).strict()).length(AUTH_METHOD_IDS.length).superRefine((items, context) => {
  const ids = items.map((item) => item.methodId);
  const positions = items.map((item) => item.position);
  if (new Set(ids).size !== AUTH_METHOD_IDS.length ||
      !AUTH_METHOD_IDS.every((id) => ids.includes(id))) {
    context.addIssue({ code: "custom", message: "Invalid method response catalogue" });
  }
  if (new Set(positions).size !== AUTH_METHOD_IDS.length) {
    context.addIssue({ code: "custom", message: "Invalid method response positions" });
  }
  if (items.some((item) => item.readiness.methodId !== item.methodId)) {
    context.addIssue({ code: "custom", message: "Readiness method ID mismatch" });
  }
});

const responseSchema = z.object({
  data: z.object({
    revision: z.number().int().min(1),
    methods: responseMethodsSchema,
  }).strict(),
}).strict();

type Snapshot = Extract<AuthMethodSettingsSnapshotResult, { ok: true }>["snapshot"];

export function createAuthMethodSettingsHandlers(dependencies: {
  getAccount?: () => Promise<CurrentAccount | null>;
  getSnapshot?: () => Promise<AuthMethodSettingsSnapshotResult>;
  updateSettings?: (input: unknown) => Promise<AuthMethodSettingsUpdateResult>;
  getReadiness?: () => AuthMethodReadiness[];
  getOrigin?: typeof configuredStepUpOrigin;
} = {}) {
  const getAccount = dependencies.getAccount ?? getCurrentAccount;
  const getSnapshot = dependencies.getSnapshot ?? (() => getAuthMethodSettingsSnapshot());
  const updateSettings = dependencies.updateSettings ?? updateAuthMethodSettings;
  const getReadiness = dependencies.getReadiness ?? getAuthMethodReadiness;
  const getOrigin = dependencies.getOrigin ?? configuredStepUpOrigin;

  async function authorize(): Promise<{ account: CurrentAccount } | { response: NextResponse }> {
    const account = await getAccount().catch(() => null);
    if (!account) {
      return { response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ) };
    }
    if (!hasCurrentPlatformRole(account, "admin")) {
      return { response: NextResponse.json(
        { error: "Administrator access required." },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ) };
    }
    return { account };
  }

  function responseFrom(snapshot: Snapshot, readiness: AuthMethodReadiness[]) {
    const parsedReadiness = readinessCatalogueSchema.safeParse(readiness);
    if (!parsedReadiness.success) throw new Error("Invalid auth readiness catalogue");
    const byId = new Map(parsedReadiness.data.map((item) => [item.methodId, item]));
    const payload = {
      data: {
        revision: snapshot.revision,
        methods: [...snapshot.methods]
          .sort((a, b) => a.position - b.position)
          .map((entry) => ({
            ...entry,
            readiness: byId.get(entry.methodId),
          })),
      },
    };
    const parsed = responseSchema.safeParse(payload);
    if (!parsed.success) throw new Error("Invalid auth settings response");
    return NextResponse.json(parsed.data, {
      headers: { "Cache-Control": "no-store" },
    });
  }

  async function GET() {
    const authorization = await authorize();
    if ("response" in authorization) return authorization.response;

    let result: AuthMethodSettingsSnapshotResult;
    try {
      result = await getSnapshot();
    } catch {
      return NextResponse.json(
        { error: "Authentication settings are temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (!result.ok) {
      return NextResponse.json(
        { error: "Authentication settings are temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    try {
      return responseFrom(result.snapshot, getReadiness());
    } catch {
      return NextResponse.json(
        { error: "Authentication settings are temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  async function PATCH(request: Request) {
    const authorization = await authorize();
    if ("response" in authorization) return authorization.response;
    const origin = getOrigin();
    if (!origin || !isSameOriginStepUpMutation(request, origin)) {
      return NextResponse.json({ error: "Invalid request origin." }, {
        status: 403, headers: { "Cache-Control": "no-store" },
      });
    }

    let body: unknown;
    try {
      body = await boundedJson(request);
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const parsed = patchInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid authentication settings request." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    // Reject ambiguous duplicate cookies rather than trusting the first value.
    const proofs = (request.headers.get("cookie") ?? "").split(";")
      .map((part) => part.trim()).filter((part) => part.startsWith(STEP_UP_PROOF_COOKIE + "="))
      .map((part) => part.slice(STEP_UP_PROOF_COOKIE.length + 1));
    const clearProof = (response: NextResponse) => {
      response.cookies.set(STEP_UP_PROOF_COOKIE, "", stepUpCookieOptions(0));
      return response;
    };
    if (proofs.length !== 1 || !/^[a-f0-9]{64}$/.test(proofs[0])) {
      return clearProof(NextResponse.json({ error: "Fresh administrator authentication required." }, {
        status: 403, headers: { "Cache-Control": "no-store" },
      }));
    }
    let result: AuthMethodSettingsUpdateResult;
    try {
      result = await updateSettings({
        ...parsed.data,
        requestId: randomUUID(),
        stepUpProof: proofs[0],
      });
    } catch {
      return clearProof(NextResponse.json(
        { error: "Authentication settings are temporarily unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ));
    }

    if (!result.ok) {
      const status = result.code === "unauthenticated" ? 401
        : result.code === "forbidden" ? 403
        : result.code === "conflict" ? 409
        : result.code === "unavailable" ? 503
        : 400;
      const message = result.code === "conflict"
        ? "Authentication settings changed. Refresh and try again."
        : result.code === "unavailable"
          ? "Authentication settings are temporarily unavailable."
          : result.code === "unauthenticated"
            ? "Authentication required."
            : result.code === "forbidden"
              ? "Administrator access or fresh authentication required."
              : "Invalid authentication settings request.";
      return clearProof(NextResponse.json(
        { error: message },
        { status, headers: { "Cache-Control": "no-store" } },
      ));
    }

    try {
      const snapshot: Snapshot = {
        revision: result.revision,
        methods: result.methods,
      };
      return clearProof(responseFrom(snapshot, getReadiness()));
    } catch {
      // The settings mutation is committed by the service; a response-generation
      // failure must not leak internals or suggest that the transaction rolled back.
      return clearProof(NextResponse.json(
        { error: "Authentication settings were saved; refresh to verify the current state." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      ));
    }
  }

  return { GET, PATCH };
}

const handlers = createAuthMethodSettingsHandlers();

export const runtime = "nodejs";
export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
