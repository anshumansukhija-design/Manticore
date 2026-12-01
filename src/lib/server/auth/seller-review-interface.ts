import "server-only";
import { z } from "zod";
import { SELLER_APPLICATION_FEEDBACK_CODES } from "../models/seller-application";
import { isSellerApplicationTestEnabled, isSellerApplicationTestOriginAllowed } from "./seller-application-test-gate";

const fields = z.strictObject({
  applicationId: z.string().regex(/^[a-f0-9]{24}$/),
  expectedUpdatedAt: z.iso.datetime({ precision: 3 }),
});
const start = fields.extend({ action: z.literal("start") });
const decision = fields.extend({
  action: z.enum(["needsInformation", "rejected"]),
  decisionNote: z.string().trim().min(8).max(500),
  confirm: z.literal("yes"),
  feedbackCodes: z.array(z.enum(SELLER_APPLICATION_FEEDBACK_CODES)).max(2),
}).refine(value => new Set(value.feedbackCodes).size === value.feedbackCodes.length &&
  (value.action === "needsInformation" ? value.feedbackCodes.length > 0 : value.feedbackCodes.length === 0));

export function parseReviewForm(form: FormData) {
  const values: Record<string, FormDataEntryValue | FormDataEntryValue[]> = Object.create(null);
  for (const [key, value] of form) {
    // React injects its own action metadata. All application fields remain strict.
    if (key.startsWith("$ACTION_")) continue;
    if (key === "feedbackCodes") {
      const entries = values[key] as FormDataEntryValue[] | undefined;
      values[key] = [...(entries ?? []), value];
    } else {
      if (Object.hasOwn(values, key)) return null;
      values[key] = value;
    }
  }
  if (values.action !== "start" && !values.feedbackCodes) values.feedbackCodes = [];
  const parsed = (values.action === "start" ? start : decision).safeParse(values);
  return parsed.success ? parsed.data : null;
}

export function reviewMutationAllowed(environment: NodeJS.ProcessEnv, effectiveUri: string, requestHeaders: Headers) {
  return isSellerApplicationTestEnabled(environment) && effectiveUri === environment.MONGODB_URI &&
    isSellerApplicationTestOriginAllowed(environment.AUTH_URL, requestHeaders.get("origin"), requestHeaders.get("sec-fetch-site"));
}
