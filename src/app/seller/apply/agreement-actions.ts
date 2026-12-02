"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  isSellerApplicationTestEnabled, isSellerApplicationTestOriginAllowed,
} from "@/lib/server/auth/seller-application-test-gate";
import type { PreparedTestAgreement } from "@/lib/server/services/seller-test-agreement-workspace";

export type TestAgreementActionState = { message: string; prepared?: PreparedTestAgreement };

export async function saveTestAgreement(_previous: TestAgreementActionState, form: FormData): Promise<TestAgreementActionState> {
  if (!isSellerApplicationTestEnabled(process.env)) return { message: "Test agreements are unavailable." };
  const requestHeaders = await headers();
  if (!isSellerApplicationTestOriginAllowed(process.env.AUTH_URL,
    requestHeaders.get("origin"), requestHeaders.get("sec-fetch-site"))) return { message: "Agreement request denied." };

  const command: Record<string, string> = Object.create(null);
  for (const [key, value] of form) {
    if (key.startsWith("$ACTION_")) continue;
    if (typeof value !== "string" || Object.hasOwn(command, key)) return { message: "Check the agreement fields." };
    command[key] = value;
  }

  const { changeTestAgreement } = await import("@/lib/server/services/seller-test-agreement-workspace");
  const result = await changeTestAgreement(command);
  if (!result.ok) {
    if (result.code === "not_effective") return { message: "This test revision is not effective yet. Try after the listed time." };
    if (["conflict", "already_accepted", "subject_stale", "agreement_unavailable", "authorization_denied"].includes(result.code)) {
      return { message: "The presentation expired or the agreement changed. Reload to check the current version." };
    }
    return { message: "The test agreement operation is unavailable or denied." };
  }

  if ("prepared" in result) return { message: "Test documents are ready for review.", prepared: result.prepared };
  revalidatePath("/seller/apply");
  revalidatePath("/admin/sellers");
  return {
    message: "acceptanceId" in result ? `Test acceptance recorded. Receipt ${result.acceptanceId}.` : "Test agreement history updated.",
  };
}
