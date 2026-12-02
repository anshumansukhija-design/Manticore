import { createAuthMethodHistoryHandler } from "@/lib/server/auth/auth-method-history-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = createAuthMethodHistoryHandler();
