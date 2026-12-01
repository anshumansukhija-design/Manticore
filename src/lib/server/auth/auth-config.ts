import { randomBytes } from "node:crypto";
import Apple from "next-auth/providers/apple";
import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";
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
    session: { strategy: "jwt" },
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
        if (user?.id && isObjectId(user.id)) {
          token.sub = user.id.trim().toLowerCase();
          // Only a new canonical provider login creates a binding. A client
          // session update or routine token refresh cannot replace it.
          if ((trigger === "signIn" || trigger === "signUp") &&
              (account?.provider === "google" || account?.provider === "apple")) {
            token.manticoreSessionId = randomBytes(32).toString("hex");
          }
        }
        return token;
      },

      async session({ session, token }) {
        if (session.user && isObjectId(token.sub)) {
          const sessionUser = session.user as typeof session.user & {
            id?: string;
          };
          sessionUser.id = token.sub.trim().toLowerCase();
        }
        // This identifier is not an authentication credential. Consumers must
        // obtain it through server-side auth(), never from request JSON.
        const boundSession = session as typeof session & { manticoreSessionId?: string };
        delete boundSession.manticoreSessionId;
        if (isObjectId(token.sub) && isSessionBinding(token.manticoreSessionId)) {
          boundSession.manticoreSessionId = token.manticoreSessionId;
        }
        return session;
      },
    },
  };
}

export const authConfig = buildAuthConfig(process.env);
