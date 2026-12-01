import { createAuthMethodPreviewHandler } from "@/lib/server/auth/auth-method-preview-handler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = createAuthMethodPreviewHandler();
