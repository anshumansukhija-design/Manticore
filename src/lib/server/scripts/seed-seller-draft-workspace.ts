import mongoose from "mongoose";
import { provisionSellerDraftFixture } from "../services/seller-draft-workspace";

async function main() {
  const [confirmation, ownerId, ...extra] = process.argv.slice(2);

  if (confirmation !== "--confirm-synthetic-owner" ||
      !ownerId || extra.length) {
    throw new Error(
      "Usage: --confirm-synthetic-owner EXISTING_FICTIONAL_ACCOUNT_ID",
    );
  }

  await provisionSellerDraftFixture(ownerId);
  console.log("Private synthetic seller fixture ready. No privileges granted.");
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Fixture setup failed.",
  );
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
