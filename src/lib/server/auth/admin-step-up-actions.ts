export const ADMIN_STEP_UP_ACTIONS = [
  "auth.methods.update",
  "account.suspend",
  "account.sessions.revoke",
  "account.session.revoke",
  "platform.grant.revoke",
  "seller.verification.approval.revoke",
  "seller.application.approve",
] as const;

export type AdminStepUpAction = (typeof ADMIN_STEP_UP_ACTIONS)[number];

export function isAdminStepUpAction(value: unknown): value is AdminStepUpAction {
  return ADMIN_STEP_UP_ACTIONS.some(action => action === value);
}
