import "server-only";

import { Types } from "mongoose";
import { z } from "zod";
import { connectToDatabase } from "../db";
import { AuditEvent } from "../models/audit-event";

const actionPattern = /^[a-z][a-z0-9]*(?:[._-][a-z0-9]+){1,5}$/;
const targetPattern = /^[a-z][a-z0-9_-]*$/;
const changedFieldPattern = /^[A-Za-z][A-Za-z0-9_.]{0,79}$/;
const requestIdPattern = /^[A-Za-z0-9._:-]{1,128}$/;
const objectIdPattern = /^[a-f0-9]{24}$/i;

export const auditEventWriteSchema = z
  .object({
    actorType: z.enum(["user", "system"]),
    actorUserId: z.string().regex(objectIdPattern).nullable(),
    action: z.string().trim().toLowerCase().min(3).max(120).regex(actionPattern),
    targetType: z.string().trim().toLowerCase().min(2).max(80).regex(targetPattern),
    targetId: z.string().trim().max(128).nullable().optional(),
    scopeType: z.string().trim().toLowerCase().max(80).regex(targetPattern).nullable().optional(),
    scopeId: z.string().trim().max(128).nullable().optional(),
    outcome: z.enum(["success", "denied", "failure"]),
    reason: z.string().trim().min(8).max(500).nullable().optional(),
    requestId: z.string().trim().max(128).regex(requestIdPattern).nullable().optional(),
    changedFields: z.array(z.string().regex(changedFieldPattern)).max(40).optional(),
  })
  .strict()
  .superRefine((input, context) => {
    if (input.actorType === "user" && !input.actorUserId) {
      context.addIssue({
        code: "custom",
        path: ["actorUserId"],
        message: "User audit events require an actor account.",
      });
    }
    if (input.actorType === "system" && input.actorUserId) {
      context.addIssue({
        code: "custom",
        path: ["actorUserId"],
        message: "System audit events cannot claim a user actor.",
      });
    }
    if (Boolean(input.scopeType) !== Boolean(input.scopeId)) {
      context.addIssue({
        code: "custom",
        path: ["scopeId"],
        message: "Scope type and scope ID must be provided together.",
      });
    }
    if (
      input.changedFields &&
      new Set(input.changedFields).size !== input.changedFields.length
    ) {
      context.addIssue({
        code: "custom",
        path: ["changedFields"],
        message: "Changed field names must be unique.",
      });
    }
  });

/**
 * Append one audit event from trusted server-side context.
 * Callers must not pass request bodies or client-supplied actor/role data.
 */
export async function writeAuditEvent(input: unknown): Promise<string> {
  const parsed = auditEventWriteSchema.parse(input);
  const eventInput = {
    ...parsed,
    actorUserId: parsed.actorUserId
      ? new Types.ObjectId(parsed.actorUserId)
      : null,
  };

  await connectToDatabase();
  const event = await AuditEvent.create(eventInput);
  return event._id.toString();
}
