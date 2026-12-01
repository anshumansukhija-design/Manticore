"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { isSellerApplicationTestEnabled } from "@/lib/server/auth/seller-application-test-gate";
import { parseReviewForm, reviewMutationAllowed } from "@/lib/server/auth/seller-review-interface";

export async function reviewSellerApplicationTest(_previous: string, form: FormData): Promise<string> {
  if (!isSellerApplicationTestEnabled(process.env)) return "Test review operations are unavailable.";
  try {
    const { env } = await import("@/lib/server/env");
    if (!reviewMutationAllowed(process.env, env.MONGODB_URI, await headers())) return "Review request denied.";
    const parsed = parseReviewForm(form);
    if (!parsed) return "Check the review fields and confirmation.";
    const service = await import("@/lib/server/services/seller-application-service");
    const result = "decisionNote" in parsed
      ? await service.decideSellerApplicationReview({
          applicationId: parsed.applicationId, expectedUpdatedAt: parsed.expectedUpdatedAt,
          decision: parsed.action, decisionNote: parsed.decisionNote, feedbackCodes: parsed.feedbackCodes,
        })
      : await service.startSellerApplicationReview({
          applicationId: parsed.applicationId, expectedUpdatedAt: parsed.expectedUpdatedAt,
        });
    if (!result.ok) {
      if (result.code === "conflict") return "This application changed. Reload it before trying again.";
      if (result.code === "forbidden" || result.code === "unauthenticated") return "Review request denied.";
      return "The review could not be saved.";
    }
    revalidatePath("/admin/sellers");
    revalidatePath("/seller/apply");
    return "Test review saved.";
  } catch {
    return "The review could not be saved.";
  }
}
