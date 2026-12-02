import "server-only";

import { pathToFileURL } from "node:url";
import mongoose from "mongoose";
import { z } from "zod";
import { canAccessPlatformRole } from "../auth/authorization-policy";
import {
  SellerVerificationPolicyApproval, SellerVerificationPolicyIdentity, SellerVerificationPolicyRevision,
} from "../models/seller-verification-policy";
import {
  changeSellerVerificationPublication, createPublicationRepository,
} from "../services/seller-verification-publication-service";
import { resolveEffectiveSellerVerificationPolicy } from "../services/seller-verification-effective-policy";
import {
  fixtureGovernance, syntheticMarket, verificationFixture,
} from "../services/seller-test-verification-fixture";
import { verificationWorkspaceEnabled } from "../services/seller-test-verification-workspace";

const actors = z.tuple([z.string().regex(/^[a-f0-9]{24}$/), z.string().regex(/^[a-f0-9]{24}$/)])
  .refine(([author, publisher]) => author !== publisher);

export async function seedSellerTestVerification(input: unknown) {
  if (!await verificationWorkspaceEnabled()) throw new Error("The exact isolated seller test database is required.");
  const [author, publisher] = actors.parse(input);
  const repository = createPublicationRepository();
  const validateGovernance = fixtureGovernance(repository);
  await repository.connect();

  for (const sellerType of ["business", "individual"] as const) {
    const scope = { marketId: syntheticMarket, sellerType };
    const fixture = verificationFixture(sellerType);
    await repository.runTransaction(async session => {
      for (const userId of [author, publisher]) {
        if (!canAccessPlatformRole({
          userId, requiredRole: "admin",
          accountStatus: await repository.findAccountStatus(userId, session),
          grants: await repository.listActiveGrants(userId, session),
        })) throw new Error("Two distinct canonical test administrators are required.");
      }

      const identity = await repository.findIdentity(scope.marketId, sellerType, session);
      if (identity !== null) return false;

      await SellerVerificationPolicyIdentity.create([{
        _id: fixture.policy.policyId, ...scope, createdBy: author,
      }], { session });
      await SellerVerificationPolicyRevision.create([{
        _id: fixture.revisionId, ...fixture.policy, createdBy: author, changeReason: "Approved fictional verification fixture",
      }], { session });
      const approvedAt = new Date();
      await SellerVerificationPolicyApproval.create([{
        _id: fixture.approvalId, ...scope, policyId: fixture.policy.policyId, policyRevision: 1,
        revisionId: fixture.revisionId, approvedBy: publisher, governanceDecisionId: fixture.governanceDecisionId,
        approvedAt, expiresAt: new Date(approvedAt.getTime() + 86_400_000),
      }], { session });
      return true;
    });

    const current = await resolveEffectiveSellerVerificationPolicy(scope, { validateGovernance });
    if (current.ok) continue;
    if (current.code !== "unpublished") throw new Error(`Existing synthetic policy is unavailable (${current.code}).`);

    const published = await changeSellerVerificationPublication({
      ...scope, action: "publish", expectedSequence: 0, revisionId: fixture.revisionId,
      approvalRecordId: fixture.approvalId, reason: "Publish the approved fictional verification fixture",
    }, {
      resolveUserId: async () => publisher,
      authorizeInTransaction: async ({ record }, session) => {
        const { sellerVerificationApprovalSchema } = await import("../auth/seller-verification-policy");
        const approval = sellerVerificationApprovalSchema.safeParse(await repository.findApproval(fixture.approvalId, session));
        return approval.success && record.actorUserId === publisher && approval.data.approvedBy === publisher &&
          await validateGovernance({ approval: approval.data, publication: record, evaluatedAt: record.recordedAt }, session);
      },
    });
    if (!published.ok) throw new Error(`Synthetic publication failed (${published.code}).`);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  seedSellerTestVerification(process.argv.slice(2)).then(() => {
    console.log("Synthetic verification policies are ready.");
  }).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Synthetic verification setup failed.");
    process.exitCode = 1;
  }).finally(() => mongoose.disconnect());
}
