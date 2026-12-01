import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose, { Types } from "mongoose";
import { SellerApplication } from "./seller-application";

function hasError(error: unknown, path: string): boolean {
  return error instanceof mongoose.Error.ValidationError && path in error.errors;
}
const userId = new Types.ObjectId();
const reviewer = new Types.ObjectId();
const profile = new Types.ObjectId();
const submittedAt = new Date("2026-11-30T00:00:00.000Z");
const reviewedAt = new Date("2026-11-30T01:00:00.000Z");
function input(overrides: Record<string, unknown> = {}) {
  return { userId, businessName: "Manticore Seller", sellerType: "business", ...overrides };
}

test("seller application defaults to a safe draft", async () => {
  const app = new SellerApplication(input());
  await app.validate();
  assert.equal(app.status, "draft");
  assert.equal(app.applicationVersion, 1);
  assert.equal(app.submittedAt, null);
  assert.equal(app.reviewedBy, null);
  assert.equal(app.sellerProfileId, null);
});

test("submitted and under-review states require submission timestamp", async () => {
  for (const status of ["submitted", "underReview"]) {
    const app = new SellerApplication(input({ status }));
    await assert.rejects(app.validate(), (e: unknown) => hasError(e, "submittedAt"));
  }
  await new SellerApplication(input({ status: "submitted", submittedAt })).validate();
});

test("review decisions require trusted reviewer/time and required reason", async () => {
  const missingReviewer = new SellerApplication(input({
    status: "rejected", submittedAt, reviewedAt, decisionNote: "No",
  }));
  await assert.rejects(missingReviewer.validate(), (e: unknown) => hasError(e, "status"));
  const missingReason = new SellerApplication(input({
    status: "needsInformation", submittedAt, reviewedBy: reviewer, reviewedAt,
  }));
  await assert.rejects(missingReason.validate(), (e: unknown) => hasError(e, "decisionNote"));
  await new SellerApplication(input({
    status: "rejected", submittedAt, reviewedBy: reviewer, reviewedAt, decisionNote: "Provide evidence",
  })).validate();
});

test("unreviewed states cannot accept internal reviewer decision notes", async () => {
  for (const status of ["submitted", "underReview", "withdrawn"]) {
    const app = new SellerApplication(input({ status, submittedAt, decisionNote: "Untrusted note" }));
    await assert.rejects(app.validate(), (e: unknown) => hasError(e, "decisionNote"));
  }
});

test("approved application must reference SellerProfile", async () => {
  const missing = new SellerApplication(input({
    status: "approved", submittedAt, reviewedBy: reviewer, reviewedAt,
  }));
  await assert.rejects(missing.validate(), (e: unknown) => hasError(e, "sellerProfileId"));
  await new SellerApplication(input({
    status: "approved", submittedAt, reviewedBy: reviewer, reviewedAt, sellerProfileId: profile,
  })).validate();
});

test("draft/withdrawn and non-approved states reject inconsistent lifecycle metadata", async () => {
  await assert.rejects(
    new SellerApplication(input({ submittedAt })).validate(),
    (e: unknown) => hasError(e, "submittedAt"),
  );
  await assert.rejects(
    new SellerApplication(input({ status: "withdrawn", submittedAt, reviewedBy: reviewer, reviewedAt })).validate(),
    (e: unknown) => hasError(e, "status"),
  );
  await assert.rejects(
    new SellerApplication(input({
      status: "rejected", submittedAt, reviewedBy: reviewer, reviewedAt, decisionNote: "No", sellerProfileId: profile,
    })).validate(),
    (e: unknown) => hasError(e, "sellerProfileId"),
  );
});

test("seller application rejects malformed refs and invalid status", async () => {
  await assert.rejects(
    new SellerApplication(input({ userId: "bad-id" })).validate(),
    (e: unknown) => hasError(e, "userId"),
  );
  await assert.rejects(
    new SellerApplication(input({
      status: "rejected", submittedAt, reviewedBy: "bad-id", reviewedAt, decisionNote: "No",
    })).validate(),
    (e: unknown) => hasError(e, "reviewedBy"),
  );
  await assert.rejects(
    new SellerApplication(input({ status: "accepted" })).validate(),
    (e: unknown) => hasError(e, "status"),
  );
});

test("strict schema rejects client privilege and raw document fields", () => {
  assert.throws(() => new SellerApplication(input({ role: "admin" })), /role/);
  assert.throws(() => new SellerApplication(input({ accessGrant: "seller" })), /accessGrant/);
  assert.throws(() => new SellerApplication(input({ documentData: "raw KYC" })), /documentData/);
});

test("indexes preserve application versions and enforce one active application", () => {
  const indexes = SellerApplication.schema.indexes();
  assert.ok(indexes.some(([keys, opts]) =>
    keys.userId === 1 && keys.applicationVersion === 1 && opts.unique === true,
  ));
  const active = indexes.find(([keys, opts]) =>
    Object.keys(keys).length === 1 && keys.userId === 1 && opts.unique === true,
  );
  assert.ok(active);
  assert.deepEqual(active?.[1].partialFilterExpression, {
    status: { $in: ["draft", "submitted", "underReview", "needsInformation"] },
  });
});


test("applicant feedback codes are bounded and separate from internal notes", async () => {
  const reviewed = {
    status: "needsInformation",
    submittedAt,
    reviewedAt,
    reviewedBy: reviewer,
    decisionNote: "Restricted internal rationale",
  };

  const app = new SellerApplication(input({
    ...reviewed,
    applicantFeedbackCodes: [
      "businessNameCorrection",
      "sellerTypeCorrection",
    ],
  }));

  await app.validate();

  assert.deepEqual(
    Array.from(app.applicantFeedbackCodes),
    ["businessNameCorrection", "sellerTypeCorrection"],
  );

  assert.equal(
    app.decisionNote,
    "Restricted internal rationale",
  );

  for (const codes of [
    ["unapprovedEvidenceRequest"],
    ["businessNameCorrection", "businessNameCorrection"],
    ["<script>"],
  ]) {
    await assert.rejects(
      new SellerApplication(input({
        ...reviewed,
        applicantFeedbackCodes: codes,
      })).validate(),
      (e: unknown) => hasError(e, "applicantFeedbackCodes"),
    );
  }
});

test("applicant feedback cannot persist outside information-request state", async () => {
  await assert.rejects(
    new SellerApplication(input({
      status: "submitted",
      submittedAt,
      applicantFeedbackCodes: ["businessNameCorrection"],
    })).validate(),
    (e: unknown) => hasError(e, "applicantFeedbackCodes"),
  );

  const draft = new SellerApplication(input());
  await draft.validate();

  assert.equal(draft.applicantFeedbackCodes.length, 0);
});

test("legacy information requests without feedback remain valid", async () => {
  await new SellerApplication(input({
    status: "needsInformation",
    submittedAt,
    reviewedAt,
    reviewedBy: reviewer,
    decisionNote: "Historical review rationale",
  })).validate();
});
