import "server-only";

import NextAuth from "next-auth";
import { authConfig } from "./lib/server/auth/auth-config";

export { authConfig };
export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
