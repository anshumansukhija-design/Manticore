import { randomBytes } from "node:crypto";
import Apple from "next-auth/providers/apple";
import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";
import { ACCOUNT_SESSION_MAX_AGE, isBoundAccountSessionActive, registerBoundAccountSession } from "./account-session-authority";
import { resolveOAuthAccount } from "../services/oauth-account";

type OAuthAccountResolver = typeof resolveOAuthAccount;

function isSessionBinding(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function isObjectId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value.trim());
}

function isVerifiedEmailClaim(profile: unknown): boolean {
  if (profile === null || typeof profile !== "object") return false;
  const claim = (profile as Record<string, unknown>).email_verified;
  return claim === true || claim === "true";
}

/**
 * Build a server-side Auth.js configuration.
 * Providers are omitted unless the shared secret and their credentials exist.
 * Provider sign-in still requires the persisted admin-enabled method and
 * readiness gate inside resolveOAuthAccount.
 */
export function buildAuthConfig(
  environment: Record<string, string | undefined>,
  resolveAccount: OAuthAccountResolver = resolveOAuthAccount,
  authority = { register: registerBoundAccountSession, isActive: isBoundAccountSessionActive },
): NextAuthConfig {
  const secret = environment.AUTH_SECRET?.trim();
  const googleId = environment.AUTH_GOOGLE_ID?.trim();
  const googleSecret = environment.AUTH_GOOGLE_SECRET?.trim();
  const appleId = environment.AUTH_APPLE_ID?.trim();
  const appleSecret = environment.AUTH_APPLE_SECRET?.trim();

  const providers = [
    ...(secret && googleId && googleSecret
      ? [Google({ clientId: googleId, clientSecret: googleSecret })]
      : []),
    ...(secret && appleId && appleSecret
      ? [Apple({ clientId: appleId, clientSecret: appleSecret })]
      : []),
  ];

  return {
    secret,
    providers,
    session: { strategy: "jwt", maxAge: ACCOUNT_SESSION_MAX_AGE },
    callbacks: {
      async signIn({ user, account, profile }) {
        if (
          !account ||
          (account.provider !== "google" && account.provider !== "apple") ||
          typeof account.providerAccountId !== "string"
        ) {
          return false;
        }

        const canonicalUserId = await resolveAccount({
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          providerEmail: user.email,
          providerEmailVerified: isVerifiedEmailClaim(profile),
        });

        if (!isObjectId(canonicalUserId)) return false;
        user.id = canonicalUserId.trim().toLowerCase();
        return true;
      },

      async jwt({ token, user, account, trigger }) {
        try {
          if ((trigger === "signIn" || trigger === "signUp") &&
              (account?.provider === "google" || account?.provider === "apple") && isObjectId(user?.id)) {
            const userId = user.id.trim().toLowerCase();
            const binding = randomBytes(32).toString("hex");
            const epoch = await authority.register(userId, binding);
            if (epoch === null) return null;
            token.sub = userId;
            token.manticoreSessionId = binding;
            token.manticoreSessionEpoch = epoch;
            return token;
          }
          if (!isObjectId(token.sub) || !isSessionBinding(token.manticoreSessionId) ||
              typeof token.manticoreSessionEpoch !== "number" || !Number.isSafeInteger(token.manticoreSessionEpoch) ||
              token.manticoreSessionEpoch < 0 ||
              !await authority.isActive(token.sub.trim().toLowerCase(), token.manticoreSessionId, token.manticoreSessionEpoch)) return null;
          return token;
        } catch {
          return null;
        }
      },

      async session({ session, token }) {
        // Consumers obtain the binding only through server-side auth().
        const boundSession = session as typeof session & { manticoreSessionId?: string; manticoreSessionEpoch?: number };
        const sessionUser = session.user as { id?: string } | undefined;
        delete boundSession.manticoreSessionId;
        delete boundSession.manticoreSessionEpoch;
        if (sessionUser) delete sessionUser.id;
        const epoch = token.manticoreSessionEpoch;
        if (sessionUser && isObjectId(token.sub) && isSessionBinding(token.manticoreSessionId) &&
          typeof epoch === "number" && Number.isSafeInteger(epoch) && epoch >= 0) {
          sessionUser.id = token.sub.trim().toLowerCase();
          boundSession.manticoreSessionId = token.manticoreSessionId;
          boundSession.manticoreSessionEpoch = epoch;
        }
        return session;
      },
    },
  };
}

export const authConfig = buildAuthConfig(process.env);
