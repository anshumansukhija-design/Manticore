"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  isSellerApplicationTestEnabled, isSellerApplicationTestOriginAllowed,
} from "@/lib/server/auth/seller-application-test-gate";

export async function saveTestVerification(_previous: string, form: FormData): Promise<string> {
  if (!isSellerApplicationTestEnabled(process.env)) return "Test verification is unavailable.";

  const requestHeaders = await headers();
  if (!isSellerApplicationTestOriginAllowed(process.env.AUTH_URL,
    requestHeaders.get("origin"), requestHeaders.get("sec-fetch-site"))) return "Verification request denied.";

  const command: Record<string, string> = Object.create(null);
  for (const [key, value] of form) {
    if (key.startsWith("$ACTION_")) continue;
    if (typeof value !== "string" || Object.hasOwn(command, key)) return "Check the verification fields.";
    command[key] = value;
  }

  const { changeTestVerification } = await import("@/lib/server/services/seller-test-verification-workspace");
  const result = await changeTestVerification(command);
  if (!result.ok) {
    if (result.code === "conflict" || result.code === "subject_stale") return "The application changed. Reload it and try again.";
    if (result.code === "invalid") return "Check the verification fields and select the reason that matches your decision.";
    return "The test verification operation is unavailable or denied.";
  }

  revalidatePath("/seller/apply");
  revalidatePath("/admin/sellers");
  return "Test verification updated.";
}
