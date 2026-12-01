import { z } from "zod";

export const verificationKey = z.string().regex(/^[a-z][a-z0-9_-]{1,63}$/);
export const verificationId = z.string().regex(/^[a-f0-9]{24}$/i).transform(id => id.toLowerCase());
export const verificationDigest = z.string().regex(/^[a-f0-9]{64}$/);
export const verificationRevision = z.number().int().positive();
export const verificationMarket = z.string().regex(/^[A-Z][A-Z0-9_-]{1,15}$/);
export const verificationSellerType = z.enum(["individual", "business"]);
const unique = (values: string[]) => new Set(values).size === values.length;

export const verificationPolicyContents = z.object({
  requirements: z.array(z.strictObject({
    key: verificationKey,
    label: z.string().trim().min(1).max(120).regex(/^[^\p{Cc}]+$/u),
    required: z.boolean(),
  })).max(40),
  agreements: z.array(z.strictObject({
    key: verificationKey,
    version: verificationRevision,
    required: z.boolean(),
  })).max(20),
}).superRefine((value, ctx) => {
  if (!unique(value.requirements.map(item => item.key)) || !unique(value.agreements.map(item => item.key))) {
    ctx.addIssue({ code: "custom", message: "Policy keys must be unique within their collection." });
  }
});

export const agreementVersionContents = z.object({
  version: verificationRevision,
  reacceptFrom: verificationRevision,
  contentDigest: verificationDigest,
  effectiveAt: z.date(),
}).refine(value => value.reacceptFrom <= value.version);
