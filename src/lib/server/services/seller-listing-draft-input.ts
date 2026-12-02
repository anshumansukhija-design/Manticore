import { z } from "zod";

const catalogueId = z.string().regex(/^[a-f0-9]{24}$/i);

export const sellerListingDraftInput = z.strictObject({
  productId: catalogueId,
  variantId: catalogueId.optional(),
  sellerSku: z.string().trim().min(1).max(80)
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/)
    .transform((sku) => sku.toUpperCase()),
  priceMinor: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER),
  currency: z.string().regex(/^[a-zA-Z]{3}$/)
    .transform((currency) => currency.toUpperCase()),
  condition: z.enum(["new", "refurbished", "used"]),
});
