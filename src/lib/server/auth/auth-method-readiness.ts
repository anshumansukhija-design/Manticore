import { AUTH_METHOD_IDS } from "../models/auth-method-settings";
import { hasVerifiedGoogleAcceptance } from "./auth-provider-acceptance";

export type AuthMethodId = (typeof AUTH_METHOD_IDS)[number];

export type AuthMethodReadiness = {
  methodId: AuthMethodId;
  credentialsPresent: boolean;
  missingEnvironment: string[];
  integrationAvailable: boolean;
  canEnable: boolean;
  blockers: string[];
};

const methodRequirements: Record<
  AuthMethodId,
  { environment: string[]; integrationAvailable: boolean; blockers: string[] }
> = {
  google: {
    environment: [
      "AUTH_SECRET",
      "AUTH_URL",
      "AUTH_GOOGLE_ID",
      "AUTH_GOOGLE_SECRET",
    ],
    integrationAvailable: true,
    blockers: [
      "Verified callback/domain configuration, provider flow, recovery, abuse controls, monitoring and market/owner acceptance evidence are required.",
    ],
  },
  "phone-otp": {
    environment: ["AUTH_SECRET", "AUTH_SMS_PROVIDER", "AUTH_SMS_API_KEY", "AUTH_SMS_FROM"],
    integrationAvailable: false,
    blockers: [
      "Phone OTP delivery provider/adapter has not been selected or implemented.",
    ],
  },
  "email-otp": {
    environment: ["AUTH_SECRET", "AUTH_EMAIL_PROVIDER", "AUTH_EMAIL_API_KEY", "AUTH_EMAIL_FROM"],
    integrationAvailable: false,
    blockers: [
      "Email OTP delivery provider/adapter and verification flow are not implemented.",
    ],
  },
  apple: {
    environment: [
      "AUTH_SECRET",
      "AUTH_URL",
      "AUTH_APPLE_ID",
      "AUTH_APPLE_SECRET",
    ],
    integrationAvailable: true,
    blockers: [
      "Verified callback/domain configuration, provider flow, recovery, abuse controls, monitoring and market/owner acceptance evidence are required.",
    ],
  },
};

/**
 * Reports configuration presence without exposing secret values.
 * Credentials alone never make a method enableable; provider/delivery and
 * identity integration must be implemented and verified separately.
 */
export function getAuthMethodReadiness(
  environment: Record<string, string | undefined> = process.env,
): AuthMethodReadiness[] {
  return AUTH_METHOD_IDS.map((methodId) => {
    const requirements = methodRequirements[methodId];
    const missingEnvironment = requirements.environment.filter(
      (name) => !environment[name]?.trim(),
    );
    const credentialsPresent = missingEnvironment.length === 0;

    return {
      methodId,
      credentialsPresent,
      missingEnvironment,
      integrationAvailable: requirements.integrationAvailable,
      // Evidence verification alone does not authorize rollout. Keep disabled
      // until the remaining security, rollback and deployment gates are accepted.
      canEnable: false,
      blockers: methodId === "google" && hasVerifiedGoogleAcceptance(environment)
        ? ["Signed acceptance evidence verified; rollout remains blocked pending final security and deployment approval."]
        : [...requirements.blockers],
    };
  });
}
