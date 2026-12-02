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

/**
 * Server-controlled revision of currently supported
 * identity-affecting application fields.
 *
 * Future material identity fields must participate in
 * this contract before becoming editable.
 */
export function nextSellerApplicationIdentityRevision(
  current: SellerApplicationInput & {
    identityRevision: number;
  },
  next: SellerApplicationInput,
): number {
  const value = current.identityRevision;

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error("Invalid identity revision");
  }

  if (
    current.businessName === next.businessName &&
    current.sellerType === next.sellerType
  ) {
    return value;
  }

  if (value === Number.MAX_SAFE_INTEGER) {
    throw new Error("Identity revision exhausted");
  }

  return value + 1;
}
