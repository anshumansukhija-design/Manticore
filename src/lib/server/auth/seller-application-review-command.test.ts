import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSellerApplicationReviewCommand } from "./seller-application-review-command";
import type { TrustedAccessGrant } from "./authorization-policy";

const reviewerId = "aaaaaaaaaaaaaaaaaaaaaaaa";
const applicantId = "bbbbbbbbbbbbbbbbbbbbbbbb";
const profileId = "cccccccccccccccccccccccc";
const reviewedAt = new Date("2026-11-30T12:30:00.000Z");
const adminGrant: TrustedAccessGrant = {
  userId: reviewerId,
  role: "admin",
  status: "active",
  scopeId: null,
};

function baseInput(overrides: Partial<Parameters<typeof buildSellerApplicationReviewCommand>[0]> = {}) {
  return {
    accountStatus: "active",
    reviewerUserId: reviewerId,
    applicantUserId: applicantId,
    grants: [adminGrant],
    currentStatus: "underReview",
    decision: "approved" as const,
    sellerProfileId: profileId,
    sellerProfileOwnerUserId: applicantId,
    reviewedAt,
    ...overrides,
  };
}

test("approved command requires active admin and matching trusted profile owner", () => {
  const command = buildSellerApplicationReviewCommand(baseInput());
  assert.ok(command);
  assert.equal(command.expectedStatus, "underReview");
  assert.deepEqual(command.update.$set, {
    status: "approved",
    reviewedBy: reviewerId,
    reviewedAt,
    decisionNote: null,
    sellerProfileId: profileId,
  });
  assert.notEqual(command.update.$set.reviewedAt, reviewedAt);
});

test("needs-information and rejection require a trimmed internal reason", () => {
  for (const decision of ["needsInformation", "rejected"] as const) {
    assert.equal(buildSellerApplicationReviewCommand(baseInput({
      decision,
      sellerProfileId: null,
      sellerProfileOwnerUserId: null,
      decisionNote: "  Please provide the missing business details.  ",
    }))?.update.$set.decisionNote, "Please provide the missing business details.");
    assert.equal(buildSellerApplicationReviewCommand(baseInput({
      decision,
      sellerProfileId: null,
      sellerProfileOwnerUserId: null,
      decisionNote: "   ",
    })), null);
  }
});

test("missing, revoked, support, or wrong-user admin grants fail closed", () => {
  assert.equal(buildSellerApplicationReviewCommand(baseInput({ grants: [] })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    grants: [{ ...adminGrant, status: "revoked" }],
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    grants: [{ ...adminGrant, role: "support" }],
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    grants: [{ ...adminGrant, userId: applicantId }],
  })), null);
});

test("approval rejects missing or cross-owned SellerProfile references", () => {
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    sellerProfileId: null,
    sellerProfileOwnerUserId: null,
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    sellerProfileOwnerUserId: reviewerId,
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    sellerProfileId: "not-an-object-id",
  })), null);
});

test("review command rejects invalid status, notes, IDs and timestamps", () => {
  assert.equal(buildSellerApplicationReviewCommand(baseInput({ currentStatus: "submitted" })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({ reviewerUserId: "bad-id" })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    decisionNote: "x".repeat(1001),
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    decisionNote: "not allowed on approval",
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    reviewedAt: new Date(Number.NaN),
  })), null);
  assert.equal(buildSellerApplicationReviewCommand(baseInput({
    accountStatus: "suspended",
  })), null);
});
