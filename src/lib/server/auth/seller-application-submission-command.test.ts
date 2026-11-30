import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSellerApplicationSubmissionCommand } from "./seller-application-submission-command";

const submittedAt = new Date("2026-11-30T12:00:00.000Z");
const validInput = { businessName: "  Manticore Seller  ", sellerType: "business" };

test("draft submission command contains only validated applicant fields and server lifecycle values", () => {
  const command = buildSellerApplicationSubmissionCommand({
    currentStatus: "draft",
    applicantInput: validInput,
    submittedAt,
  });
  assert.ok(command);
  assert.equal(command.expectedStatus, "draft");
  assert.deepEqual(command.update.$set, {
    businessName: "Manticore Seller",
    sellerType: "business",
    status: "submitted",
    submittedAt,
    reviewedBy: null,
    reviewedAt: null,
    decisionNote: null,
    sellerProfileId: null,
  });
  assert.equal("applicationVersion" in command.update.$set, false);
});

test("needs-information resubmission clears all stale review metadata", () => {
  const command = buildSellerApplicationSubmissionCommand({
    currentStatus: "needsInformation",
    applicantInput: { businessName: "Seller", sellerType: "individual" },
    submittedAt,
  });
  assert.ok(command);
  assert.equal(command.expectedStatus, "needsInformation");
  assert.equal(command.update.$set.reviewedBy, null);
  assert.equal(command.update.$set.reviewedAt, null);
  assert.equal(command.update.$set.decisionNote, null);
  assert.equal(command.update.$set.status, "submitted");
});

test("unsupported states cannot produce an applicant submission command", () => {
  for (const currentStatus of ["submitted", "underReview", "approved", "rejected", "withdrawn", "unknown"]) {
    assert.equal(buildSellerApplicationSubmissionCommand({
      currentStatus,
      applicantInput: validInput,
      submittedAt,
    }), null);
  }
});

test("invalid or privilege-injected applicant input is rejected", () => {
  assert.equal(buildSellerApplicationSubmissionCommand({
    currentStatus: "draft",
    applicantInput: { ...validInput, userId: "attacker", status: "approved", role: "admin" },
    submittedAt,
  }), null);
  assert.equal(buildSellerApplicationSubmissionCommand({
    currentStatus: "draft",
    applicantInput: { businessName: "x", sellerType: "business" },
    submittedAt,
  }), null);
});

test("invalid server timestamp is rejected and valid timestamp is copied", () => {
  assert.equal(buildSellerApplicationSubmissionCommand({
    currentStatus: "draft",
    applicantInput: validInput,
    submittedAt: new Date(Number.NaN),
  }), null);
  const command = buildSellerApplicationSubmissionCommand({
    currentStatus: "draft",
    applicantInput: validInput,
    submittedAt,
  });
  assert.ok(command);
  assert.notEqual(command.update.$set.submittedAt, submittedAt);
  assert.equal(command.update.$set.submittedAt.getTime(), submittedAt.getTime());
});
