import { createAdminStepUpRouteHandlers } from "@/lib/server/auth/admin-step-up-route-handlers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const POST = createAdminStepUpRouteHandlers().POST;
