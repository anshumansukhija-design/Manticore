"use server";

import { headers } from "next/headers";
import { z } from "zod";

import {
  sellerApplicationInputSchema,
} from "@/lib/server/auth/seller-application-input";

import {
  isSellerApplicationTestEnabled,
  isSellerApplicationTestOriginAllowed,
} from "@/lib/server/auth/seller-application-test-gate";

const objectId = z.string().regex(/^[a-f0-9]{24}$/);

const timestamp = z.string().refine(value => {
  try {
    return new Date(value).toISOString() === value;
  } catch {
    return false;
  }
});

const saveSchema = z.discriminatedUnion("action", [
  sellerApplicationInputSchema.extend({
    action: z.literal("create"),
  }).strict(),

  sellerApplicationInputSchema.extend({
    action: z.literal("edit"),
    applicationId: objectId,
    expectedUpdatedAt: timestamp,
  }).strict(),
]);

export async function saveSellerApplicationTest(
  input: unknown,
): Promise<
  import("@/lib/server/services/seller-application-service")
    .SellerApplicationViewResult
> {
  // Never import the database-backed service until
  // the isolated local test environment is enabled.
  if (!isSellerApplicationTestEnabled(process.env)) {
    return { ok: false, code: "forbidden" };
  }

  try {
    const requestHeaders = await headers();

    if (!isSellerApplicationTestOriginAllowed(
      process.env.AUTH_URL,
      requestHeaders.get("origin"),
      requestHeaders.get("sec-fetch-site"),
    )) {
      return { ok: false, code: "forbidden" };
    }

    const parsed = saveSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, code: "invalid" };
    }

    // Check effective environment rather than
    // trusting the client or request URL.
    const { env } = await import("@/lib/server/env");

    if (env.MONGODB_URI !== process.env.MONGODB_URI) {
      return { ok: false, code: "forbidden" };
    }

    const {
      createSellerApplicationDraft,
      editSellerApplicationDraft,
    } = await import(
      "@/lib/server/services/seller-application-service"
    );

    const { action, ...fields } = parsed.data;

    // No caller-supplied actor or permission.
    // Existing services resolve canonical session,
    // ownership, lifecycle and concurrency.
    return action === "create"
      ? await createSellerApplicationDraft(fields)
      : await editSellerApplicationDraft(fields);
  } catch {
    return { ok: false, code: "unavailable" };
  }
}
