import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SellerApplicationsView } from "./seller-applications-view";

const application = {
  applicationId: "0123456789abcdef01234567",
  applicationVersion: 2,
  businessName: "Synthetic & Company",
  sellerType: "business",
  status: "needsInformation",
  submittedAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:01:00.000Z",
} as const;

test("queue keeps filters for pagination but omits search from detail links", () => {
  const html = renderToStaticMarkup(<SellerApplicationsView status="needsInformation" search="Synthetic & Co"
    result={{ ok: true, applications: [application], page: 2, hasNext: true, atPageLimit: false }} detail={null} />);
  assert.match(html, /name="search"/);
  assert.match(html, /name="status"/);
  assert.match(html, /search=Synthetic\+%26\+Co&amp;page=3/);
  assert.match(html, /href="\/admin\/seller-applications\?application=0123456789abcdef01234567#application-detail"/);
  assert.match(html, /id="application-results"[^>]*tabindex="-1"/i);
  assert.match(html, /Needs information/);
});

test("queue explains capped results and recovers from empty pages", () => {
  const capped = renderToStaticMarkup(<SellerApplicationsView
    result={{ ok: true, applications: [application], page: 100, hasNext: false, atPageLimit: true }} detail={null} />);
  assert.match(capped, /Narrow the filters/);
  assert.doesNotMatch(capped, />Next<\/a>/);
  const empty = renderToStaticMarkup(<SellerApplicationsView status="rejected"
    result={{ ok: true, applications: [], page: 3, hasNext: false, atPageLimit: false }} detail={null} />);
  assert.match(empty, /No applications match/);
  assert.match(empty, /href="\/admin\/seller-applications\?status=rejected#application-results">Return to first page/);
});

test("permission and service errors do not expose the credential-driven sign-in selector", () => {
  for (const [code, message] of [
    ["unauthenticated", /Sign-in is currently unavailable/],
    ["forbidden", /lacks an active platform administrator grant/],
    ["unavailable", /could not be loaded/],
  ] as const) {
    const html = renderToStaticMarkup(<SellerApplicationsView result={{ ok: false, code }} detail={null} />);
    assert.match(html, /role="alert"/);
    assert.match(html, message);
    assert.doesNotMatch(html, /api\/auth\/signin|name="search"/);
  }
});

test("detail exposes status and version history with a focusable target", () => {
  const html = renderToStaticMarkup(<SellerApplicationsView result={null}
    detail={{ ok: true, application, priorVersions: [], hasMoreHistory: false }} />);
  assert.match(html, /id="application-detail"[^>]*tabindex="-1"/i);
  assert.match(html, /Synthetic &amp; Company/);
  assert.match(html, /No prior submitted versions/);
  assert.match(html, /dateTime="2026-12-01T00:01:00.000Z"/i);
  assert.doesNotMatch(html, /decisionNote|reviewedBy/);
});
