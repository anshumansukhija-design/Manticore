import "server-only";

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { bootstrapFirstAdmin } from "../services/first-admin-bootstrap-service";

const confirmationFlag = "--confirm-first-admin-bootstrap";

export async function runFirstAdminBootstrapCommand(args: string[]): Promise<number> {
  const [provider, confirmation, ...extra] = args;
  if (
    extra.length !== 0 ||
    (provider !== "google" && provider !== "apple") ||
    confirmation !== confirmationFlag
  ) {
    console.error(
      "Usage: npm run bootstrap:first-admin -- <google|apple> --confirm-first-admin-bootstrap",
    );
    return 2;
  }

  const result = await bootstrapFirstAdmin({ provider });
  if (!result.ok) {
    console.error(`First-admin bootstrap refused (${result.code}). No changes were committed.`);
    return 1;
  }

  console.info(
    `First platform administrator bootstrapped using ${result.provider}; authentication settings revision ${result.settingsRevision}.`,
  );
  return 0;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : "";
if (fileURLToPath(import.meta.url) === invokedPath) {
  runFirstAdminBootstrapCommand(process.argv.slice(2))
    .then((exitCode) => {
      process.exitCode = exitCode;
    })
    .catch(() => {
      console.error("First-admin bootstrap failed safely. No secret or database details are available.");
      process.exitCode = 1;
    });
}
