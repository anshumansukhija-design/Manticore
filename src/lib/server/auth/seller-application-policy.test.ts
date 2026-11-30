import assert from "node:assert/strict";
import { test } from "node:test";
import { canTransitionSellerApplication } from "./seller-application-policy";
import type { TrustedAccessGrant } from "./authorization-policy";

const USER = "64a000000000000000000001";
const OTHER = "64a000000000000000000002";
const PROFILE = "64a000000000000000000010";
function adminGrant(overrides: Partial<TrustedAccessGrant> = {}): TrustedAccessGrant {
  return { userId: USER, role: "admin", status: "active", scopeId: null, ...overrides };
}
function input(overrides: Partial<Parameters<typeof canTransitionSellerApplication>[0]> = {}) {
  return {
    accountStatus: "active",
    actorType: "applicant" as const,
    actorUserId: USER,
    applicantUserId: USER,
    currentStatus: "draft",
    nextStatus: "submitted",
    ...overrides,
  };
}

test("applicant can submit own draft or needs-information application", () => {
  assert.equal(canTransitionSellerApplication(input()), true);
  assert.equal(canTransitionSellerApplication(input({
    currentStatus: "needsInformation", nextStatus: "submitted",
  })), true);
  assert.equal(canTransitionSellerApplication(input({
    currentStatus: "submitted", nextStatus: "withdrawn",
  })), true);
});

test("applicant cannot submit another account's application or alter review fields", () => {
  assert.equal(canTransitionSellerApplication(input({ applicantUserId: OTHER })), false);
  assert.equal(canTransitionSellerApplication(input({ actorUserId: OTHER })), false);
  assert.equal(canTransitionSellerApplication(input({ decisionNote: "approve me" })), false);
  assert.equal(canTransitionSellerApplication(input({ sellerProfileId: PROFILE })), false);
  assert.equal(canTransitionSellerApplication(input({ accountStatus: "suspended" })), false);
});

test("applicant cannot skip review or use invalid state transitions", () => {
  assert.equal(canTransitionSellerApplication(input({
    currentStatus: "draft", nextStatus: "approved",
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    currentStatus: "underReview", nextStatus: "rejected",
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    currentStatus: "approved", nextStatus: "submitted",
  })), false);
});

test("admin must have active platform-wide admin grant to start review", () => {
  const base = input({
    actorType: "admin", currentStatus: "submitted", nextStatus: "underReview",
    grants: [adminGrant()],
  });
  assert.equal(canTransitionSellerApplication(base), true);
  assert.equal(canTransitionSellerApplication({ ...base, grants: [] }), false);
  assert.equal(canTransitionSellerApplication({ ...base, actorUserId: OTHER }), false);
  assert.equal(canTransitionSellerApplication({ ...base, accountStatus: "closed" }), false);
  assert.equal(canTransitionSellerApplication({
    ...base, grants: [adminGrant({ status: "revoked" })],
  }), false);
  assert.equal(canTransitionSellerApplication({
    ...base, grants: [adminGrant({ scopeId: "64a000000000000000000099" })],
  }), false);
});

test("only admin may make review decisions; support cannot approve/reject", () => {
  const base = input({
    actorType: "admin", currentStatus: "underReview", nextStatus: "rejected",
    grants: [adminGrant()], decisionNote: "Insufficient evidence",
  });
  assert.equal(canTransitionSellerApplication(base), true);
  assert.equal(canTransitionSellerApplication({ ...base, actorType: "support" }), false);
});

test("review decision requires a reason or linked seller profile", () => {
  const admin = { actorType: "admin" as const, grants: [adminGrant()] };
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "needsInformation",
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "rejected", decisionNote: "  ",
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "approved",
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "approved", sellerProfileId: PROFILE,
    sellerProfileOwnerUserId: USER,
  })), true);
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "approved", sellerProfileId: PROFILE,
    sellerProfileOwnerUserId: OTHER,
  })), false);
  assert.equal(canTransitionSellerApplication(input({
    ...admin, currentStatus: "underReview", nextStatus: "approved", sellerProfileId: PROFILE,
    decisionNote: "No note allowed on approval",
  })), false);
});
