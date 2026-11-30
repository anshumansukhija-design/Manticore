export type FirstAdminBootstrapProvider = "google" | "apple";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 254 || !emailPattern.test(email)) {
    return null;
  }
  return email;
}

/**
 * Narrow exception for the first owner-configured admin's verified OAuth
 * sign-in. This policy never grants a role and must receive admin state from
 * a trusted server/database query, not request or session claims.
 */
export function isFirstAdminOAuthBootstrapAllowed(input: {
  provider: string;
  providerEmail: string | null | undefined;
  providerEmailVerified: boolean;
  configuredBootstrapEmail: string | null | undefined;
  activePlatformAdminState: "present" | "absent" | "unknown";
}): boolean {
  if (input.provider !== "google" && input.provider !== "apple") return false;
  if (input.providerEmailVerified !== true) return false;
  if (input.activePlatformAdminState !== "absent") return false;

  const configuredEmail = normalizeEmail(input.configuredBootstrapEmail);
  const verifiedEmail = normalizeEmail(input.providerEmail);

  return configuredEmail !== null &&
    verifiedEmail !== null &&
    configuredEmail === verifiedEmail;
}
