import assert from "node:assert/strict";
import test from "node:test";

import {
  buildTrendSeries,
  formatDuration,
  pluralize,
} from "@/lib/analytics/format";
import {
  detectSource,
  identifyBrowser,
  identifyDevice,
  normalizeReferrer,
} from "@/lib/analytics/identify";
import { validateAnalyticsEvents } from "@/lib/analytics/validate";

const validEvent = {
  type: "page_view",
  sessionId: "11111111-1111-4111-8111-111111111111",
  visitorId: "22222222-2222-4222-8222-222222222222",
  timestamp: new Date().toISOString(),
  path: "/",
};

test("identifies campaign and referrer sources", () => {
  assert.equal(detectSource("linkedin"), "LinkedIn");
  assert.equal(detectSource(undefined, "github.com"), "GitHub");
  assert.equal(detectSource(undefined, ""), "Direct");
  assert.equal(
    normalizeReferrer("https://example.com/path?q=private"),
    "example.com",
  );
});

test("stores only coarse user agent categories", () => {
  assert.equal(identifyBrowser("Mozilla Chrome/130.0 Safari/537.36"), "Chrome");
  assert.equal(identifyDevice("Mozilla iPhone Mobile Safari"), "Mobile");
});

test("accepts known event fields and rejects unknown, non-finite, or unsafe fields", () => {
  assert.equal(validateAnalyticsEvents([validEvent])?.length, 1);
  assert.equal(
    validateAnalyticsEvents([
      { ...validEvent, email: "should-not-be-collected@example.com" },
    ]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, scrollDepth: 101 }]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, durationMs: Number.NaN }]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([
      { ...validEvent, scrollDepth: Number.POSITIVE_INFINITY },
    ]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, section: "hero.views" }]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, section: "$inc" }]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, section: "__proto__" }]),
    null,
  );
  assert.equal(
    validateAnalyticsEvents([{ ...validEvent, path: "https://evil.com" }]),
    null,
  );
  assert.equal(validateAnalyticsEvents([]), null);
});

test("formats durations safely", () => {
  assert.equal(formatDuration(0), "0m 00s");
  assert.equal(formatDuration(65_000), "1m 05s");
  assert.equal(formatDuration(-500), "0m 00s");
  assert.equal(formatDuration(Number.NaN), "0m 00s");
});

test("pluralizes labels and pads multi-day trend windows", () => {
  assert.equal(pluralize(0, "session"), "0 sessions");
  assert.equal(pluralize(1, "session"), "1 session");
  assert.equal(pluralize(3, "session"), "3 sessions");

  assert.deepEqual(buildTrendSeries("2026-12-05", [], 7), []);
  const padded = buildTrendSeries(
    "2026-12-05",
    [{ date: "2026-12-05", visitors: 4 }],
    7,
  );
  assert.equal(padded.length, 7);
  assert.equal(padded[0]?.date, "2026-11-29");
  assert.equal(padded[0]?.visitors, 0);
  assert.equal(padded[6]?.date, "2026-12-05");
  assert.equal(padded[6]?.visitors, 4);
});
