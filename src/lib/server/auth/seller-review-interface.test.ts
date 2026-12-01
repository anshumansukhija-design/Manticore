import assert from "node:assert/strict";
import test from "node:test";
import { parseSellerTestCommand, parseReviewForm, reviewMutationAllowed } from "./seller-review-interface";

function form(action: string) {
  const value = new FormData();
  value.set("action", action);
  value.set("applicationId", "a".repeat(24));
  value.set("expectedUpdatedAt", "2026-12-01T00:00:00.000Z");
  return value;
}

test("review form permits only scoped commands with required rationale and feedback", () => {
  assert.ok(parseReviewForm(form("start")));
  assert.equal(parseReviewForm(form("approved")), null);
  const request = form("needsInformation");
  request.set("decisionNote", "Internal synthetic test reason");
  assert.equal(parseReviewForm(request), null);
  request.set("confirm", "yes");
  assert.equal(parseReviewForm(request), null);
  request.set("feedbackCodes", "businessNameCorrection");
  assert.ok(parseReviewForm(request));
  request.append("feedbackCodes", "businessNameCorrection");
  assert.equal(parseReviewForm(request), null);
  request.delete("feedbackCodes");
  request.set("action", "rejected");
  assert.ok(parseReviewForm(request));
  request.set("actorId", "b".repeat(24));
  assert.equal(parseReviewForm(request), null);
});

test("review requests require the opt-in exact isolated URI and trusted HTTPS origin", () => {
  const uri = "mongodb://127.0.0.1:27017/manticore_test?directConnection=true";
  const environment: NodeJS.ProcessEnv = { NODE_ENV: "development", MANTICORE_SELLER_APPLICATION_TEST_UI: "1",
    MONGODB_URI: uri, AUTH_URL: "https://example.test" };
  const headers = new Headers({ origin: "https://example.test", "sec-fetch-site": "same-origin" });
  assert.ok(reviewMutationAllowed(environment, uri, headers));
  assert.equal(reviewMutationAllowed({ ...environment, NODE_ENV: "production" }, uri, headers), false);
  assert.equal(reviewMutationAllowed(environment, uri + "&other=true", headers), false);
  assert.equal(reviewMutationAllowed(environment, uri, new Headers({ origin: "https://foreign.test" })), false);
  headers.set("sec-fetch-site", "cross-site");
  assert.equal(reviewMutationAllowed(environment, uri, headers), false);
});


test("applicant commands allow only lifecycle fields and ownership is never caller supplied", () => {
  const target = { applicationId: "a".repeat(24), expectedUpdatedAt: "2026-12-01T00:00:00.000Z" };
  const details = { businessName: "Synthetic seller", sellerType: "business" };
  assert.equal(parseSellerTestCommand({ ...details, action: "create" }).success, true);
  assert.equal(parseSellerTestCommand({ ...details, ...target, action: "edit" }).success, true);
  assert.equal(parseSellerTestCommand({ ...details, ...target, action: "submit" }).success, true);
  assert.equal(parseSellerTestCommand({ ...target, action: "withdraw" }).success, true);
  assert.equal(parseSellerTestCommand({ ...target, ...details, action: "withdraw" }).success, false);
  assert.equal(parseSellerTestCommand({ ...target, ...details, action: "submit", userId: "b".repeat(24) }).success, false);
  assert.equal(parseSellerTestCommand({ ...target, action: "approve" }).success, false);
  assert.equal(parseSellerTestCommand({ ...details, action: "submit" }).success, false);
});
