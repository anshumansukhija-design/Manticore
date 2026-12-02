"use server";

import { headers } from "next/headers";
import { parseSellerTestCommand } from "@/lib/server/auth/seller-review-interface";

import {
  isSellerApplicationTestEnabled,
  isSellerApplicationTestOriginAllowed,
} from "@/lib/server/auth/seller-application-test-gate";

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

    const parsed = parseSellerTestCommand(input);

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
      readLatestSellerApplication,
      submitSellerApplication,
      withdrawSellerApplication,
    } = await import(
      "@/lib/server/services/seller-application-service"
    );

    const command = parsed.data;
    switch (command.action) {
      case "create":
        return await createSellerApplicationDraft({ businessName: command.businessName, sellerType: command.sellerType });
      case "edit":
        return await editSellerApplicationDraft({
          applicationId: command.applicationId, expectedUpdatedAt: command.expectedUpdatedAt,
          businessName: command.businessName, sellerType: command.sellerType,
        });
      case "withdraw":
        return await withdrawSellerApplication({ applicationId: command.applicationId, expectedUpdatedAt: command.expectedUpdatedAt });
      case "submit": {
        const result = await submitSellerApplication({
          applicationId: command.applicationId, expectedUpdatedAt: command.expectedUpdatedAt,
          businessName: command.businessName, sellerType: command.sellerType,
        });
        if (!result.ok) return result;
        const receipt = await readLatestSellerApplication();
        return receipt.ok && receipt.application?.applicationId === result.applicationId
          ? receipt : { ok: false, code: "unavailable" };
      }
    }
  } catch {
    return { ok: false, code: "unavailable" };
  }
}
