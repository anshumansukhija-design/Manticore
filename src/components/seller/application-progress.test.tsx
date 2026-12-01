import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ApplicationProgress } from "./application-progress";

test("applicant errors do not render application details or controls", () => {
  const denied = renderToStaticMarkup(<ApplicationProgress progress={{ ok: false, code: "forbidden" }} />);
  assert.match(denied, /role="alert"/);
  assert.match(denied, /An active applicant session is required/);
  assert.doesNotMatch(denied, /Business name|<form|<button/);
  const unavailable = renderToStaticMarkup(<ApplicationProgress progress={{ ok: false, code: "unavailable" }} />);
  assert.match(unavailable, /Your application could not be loaded/);
});

test("applicant view renders the receipt and safe dated history", () => {
  const date = "2026-12-01T00:00:00.000Z";
  const html = renderToStaticMarkup(<ApplicationProgress progress={{
    ok: true,
    application: {
      applicationId: "a".repeat(24), applicationVersion: 1, businessName: "Synthetic & Company", sellerType: "business",
      status: "needsInformation", updatedAt: date, submittedAt: date,
    },
    nextStep: "update_and_resubmit",
    feedback: "more_information_requested",
    history: [{ kind: "information_requested", occurredAt: date }, { kind: "submitted", occurredAt: date }],
    hasMoreHistory: true,
  }} />);
  assert.match(html, /Synthetic &amp; Company/);
  assert.match(html, /Last submitted/);
  assert.match(html, /Application history/);
  assert.match(html, /More information requested/);
  assert.match(html, /Showing the 20 most recent events/);
  assert.match(html, /<time dateTime="2026-12-01T00:00:00.000Z"/i);
  assert.doesNotMatch(html, /decisionNote|reviewedBy|<form|<button/);
});
