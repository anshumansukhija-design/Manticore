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

    if (command.action === "createListing") {
      const { action, shopId, priceMinor, variantId, ...fields } = command;
      if (action !== "createListing" || !/^(0|[1-9]\\d*)$/.test(priceMinor ?? "")) {
        return "Enter a whole, non-negative price in minor units.";
      }

      const { createSellerListingDraft } = await import(
        "@/lib/server/services/seller-draft-workspace"
      );
      const result = await createSellerListingDraft({
        shopId,
        draft: {
          ...fields,
          priceMinor: Number(priceMinor),
          ...(variantId ? { variantId } : {}),
        },
      });

      if (!result.ok) {
        if (result.code === "conflict") return "This shop already uses that SKU.";
        if (result.code === "invalid") return "Check the catalogue IDs, SKU, price and currency.";
        return "The draft could not be confirmed. Reload the shop before retrying.";
      }

      revalidatePath(`/seller/shop/${shopId}`);
      return "Listing draft saved.";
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
