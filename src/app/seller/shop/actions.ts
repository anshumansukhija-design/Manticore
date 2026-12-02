"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import {
  isSellerApplicationTestEnabled,
  isSellerApplicationTestOriginAllowed,
} from "@/lib/server/auth/seller-application-test-gate";

export async function saveSellerWorkspace(
  _previous: string,
  form: FormData,
): Promise<string> {
  if (!isSellerApplicationTestEnabled(process.env)) {
    return "Private test workspace unavailable.";
  }

  try {
    const requestHeaders = await headers();

    if (!isSellerApplicationTestOriginAllowed(
      process.env.AUTH_URL,
      requestHeaders.get("origin"),
      requestHeaders.get("sec-fetch-site"),
    )) {
      return "Request denied.";
    }

    const command: Record<string, string> = Object.create(null);

    for (const [key, value] of form) {
      if (key.startsWith("$ACTION_")) continue;

      if (typeof value !== "string" || Object.hasOwn(command, key)) {
        return "Check the submitted fields.";
      }

      command[key] = value;
    }

    const { changeSellerDraftWorkspace } = await import(
      "@/lib/server/services/seller-draft-workspace"
    );

    const result = await changeSellerDraftWorkspace(command);

    if (!result.ok) {
      if (result.code === "conflict") {
        return "The draft changed. Reload before trying again.";
      }

      if (result.code === "invalid") {
        return "Check the permitted fields and their lengths.";
      }

      return "The operation was denied or could not be confirmed.";
    }

    revalidatePath("/seller/dashboard");
    revalidatePath("/seller/shop");

    if (command.action === "edit" &&
        /^[a-f0-9]{24}$/.test(command.shopId ?? "")) {
      revalidatePath(`/seller/shop/${command.shopId}`);
    }

    return "Synthetic draft saved.";
  } catch {
    return "The operation could not be confirmed. Reload before retrying.";
  }
}
