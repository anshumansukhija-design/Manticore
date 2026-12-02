import "server-only";

type Environment = Record<string, string | undefined>;
const MAX_WINDOW_MS = 30 * 60 * 1000;

/** Deployment-owned authorization only. Never populate from a browser request. */
export function authorizedBootstrapSubject(
  environment: Environment,
  provider: "google" | "apple",
  now = new Date(),
): string | null {
  const subject = environment.MANTICORE_BOOTSTRAP_PROVIDER_SUBJECT;
  const expires = environment.MANTICORE_BOOTSTRAP_EXPIRES_AT;
  if (environment.MANTICORE_BOOTSTRAP_ARMED !== "true" ||
      environment.MANTICORE_BOOTSTRAP_PROVIDER !== provider ||
      !subject || subject.length > 255 || subject !== subject.trim() ||
      /[\x00-\x1f\x7f]/.test(subject) || !expires ||
      !Number.isFinite(now.getTime())) return null;
  const expiry = new Date(expires);
  const remaining = expiry.getTime() - now.getTime();
  if (!Number.isFinite(remaining) || expiry.toISOString() !== expires ||
      remaining <= 0 || remaining > MAX_WINDOW_MS) return null;
  return subject;
}
