import { z } from "zod";

/**
 * Applicant-controlled fields accepted when starting a seller application.
 * Account identity, status, reviewer, grants and profile links are server-only.
 */
export const sellerApplicationInputSchema = z.object({
  businessName: z.string().trim().min(2).max(160),
  sellerType: z.enum(["individual", "business"]),
}).strict();

export type SellerApplicationInput = z.infer<typeof sellerApplicationInputSchema>;

export function parseSellerApplicationInput(value: unknown) {
  return sellerApplicationInputSchema.safeParse(value);
}
