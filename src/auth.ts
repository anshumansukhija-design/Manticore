import "server-only";

import NextAuth, { type NextAuthConfig } from "next-auth";

/**
 * Framework-only configuration.
 *
 * No provider is enabled until the owner approves a sign-in method and its
 * verification, recovery, abuse-prevention, and operational controls.
 */
export const authConfig = {
  providers: [],
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
