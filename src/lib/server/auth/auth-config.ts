import type { NextAuthConfig } from "next-auth";

/**
 * Pure, provider-free configuration shared by the Auth.js runtime and tests.
 * Keep this module free of NextAuth runtime initialization so unit tests can
 * inspect the configuration without loading Next.js server components.
 */
export const authConfig: NextAuthConfig = {
  providers: [],
};
