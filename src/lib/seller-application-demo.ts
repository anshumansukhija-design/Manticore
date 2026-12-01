import { z } from "zod";

import {
  sellerApplicationInputSchema,
} from "./server/auth/seller-application-input";

export const DEMO_STORAGE_KEY =
  "manticore-synthetic-seller-application-v1";

const demoSchema = sellerApplicationInputSchema.extend({
  status: z.enum([
    "draft",
    "submitted",
    "withdrawn",
  ]),

  version: z.number()
    .int().positive().max(Number.MAX_SAFE_INTEGER),
}).strict();

export type DemoSellerApplication =
  z.infer<typeof demoSchema>;

export function parseDemoSellerApplication(
  value: string | null,
): DemoSellerApplication | null {
  if (!value || value.length > 2048) return null;

  try {
    const parsed = demoSchema.safeParse(
      JSON.parse(value),
    );

    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function changeDemoSellerApplication(
  current: DemoSellerApplication | null,
  action: "save" | "submit" | "withdraw",
  input: unknown,
): DemoSellerApplication | null {
  if (current && !demoSchema.safeParse(current).success) {
    return null;
  }

  if (action === "withdraw") {
    return current?.status === "submitted"
      ? { ...current, status: "withdrawn" }
      : null;
  }

  const parsed =
    sellerApplicationInputSchema.safeParse(input);

  if (!parsed.success) return null;

  if (action === "save") {
    if (current?.status === "submitted") {
      return null;
    }

    const version = current?.status === "withdrawn"
      ? current.version + 1
      : current?.version ?? 1;

    if (!Number.isSafeInteger(version)) {
      return null;
    }

    return {
      ...parsed.data,
      status: "draft",
      version,
    };
  }

  if (action === "submit") {
    if (current?.status !== "draft") return null;

    // Unsaved changes must be saved before submission.
    if (
      parsed.data.businessName !== current.businessName ||
      parsed.data.sellerType !== current.sellerType
    ) {
      return null;
    }

    return {
      ...current,
      status: "submitted",
    };
  }

  return null;
}
