import { NextResponse } from "next/server";

import {
  detectSource,
  identifyBrowser,
  identifyDevice,
  normalizeReferrer,
} from "@/lib/analytics/identify";
import type { AnalyticsEventInput } from "@/lib/analytics/types";
import { validateAnalyticsEvents } from "@/lib/analytics/validate";
import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 64 * 1024;
const EVENT_WINDOW_MS = 24 * 60 * 60 * 1000;
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
const MEANINGFUL_EVENT_TYPES = new Set([
  "button_click",
  "download_resume",
  "contact_click",
  "external_link_click",
  "page_complete",
]);

function extractCountryCode(request: Request): string | undefined {
  const raw = request.headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  return raw && COUNTRY_CODE_PATTERN.test(raw) ? raw : undefined;
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Analytics is not configured." },
      { status: 503 },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Analytics payload too large." },
      { status: 413 },
    );
  }

  const rawBody = await request.text().catch(() => "");
  if (!rawBody || rawBody.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Invalid analytics payload." },
      { status: 400 },
    );
  }

  let payload: { events?: unknown } | null = null;
  try {
    payload = JSON.parse(rawBody) as { events?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid analytics payload." },
      { status: 400 },
    );
  }

  const events = validateAnalyticsEvents(payload?.events);
  if (!events) {
    return NextResponse.json(
      { error: "Invalid analytics payload." },
      { status: 400 },
    );
  }

  const now = new Date();
  if (
    events.some(
      (event) => Math.abs(now.getTime() - Date.parse(event.timestamp)) > EVENT_WINDOW_MS,
    )
  ) {
    return NextResponse.json(
      { error: "Event timestamp is outside the accepted window." },
      { status: 400 },
    );
  }

  await ensureDatabaseIndexes();
  const db = await getDatabase();

  // Strip full referrer URLs before persisting raw events to enforce privacy policy.
  const sanitizedEvents = events.map((event) => {
    const normalizedReferrer = normalizeReferrer(event.referrer);
    const cleaned = { ...event };
    delete cleaned.referrer;
    return {
      ...cleaned,
      ...(normalizedReferrer ? { referrer: normalizedReferrer } : {}),
      timestamp: new Date(event.timestamp),
      receivedAt: now,
    };
  });

  await db
    .collection("analytics_events")
    .insertMany(sanitizedEvents, { ordered: false });

  // Group by sessionId so mixed-session batches never attribute events to the wrong session.
  const eventsBySession = new Map<string, AnalyticsEventInput[]>();
  for (const event of events) {
    const bucket = eventsBySession.get(event.sessionId);
    if (bucket) bucket.push(event);
    else eventsBySession.set(event.sessionId, [event]);
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  const browser = identifyBrowser(userAgent);
  const device = identifyDevice(userAgent);
  const country = extractCountryCode(request);

  await Promise.all(
    [...eventsBySession.entries()].map(async ([sessionId, sessionEvents]) => {
      const first = sessionEvents[0];
      const referrer = normalizeReferrer(
        sessionEvents.find((event) => event.referrer)?.referrer,
      );
      const utmSource = sessionEvents.find((event) => event.utmSource)?.utmSource;

      let durationMs = 0;
      let maxScrollDepth = 0;
      let pageViews = 0;
      let completed = false;
      let meaningful = false;
      let earliestTimestamp = Date.parse(first.timestamp);
      let latestTimestamp = earliestTimestamp;

      const sectionIncrements = new Map<
        string,
        { views: number; durationMs: number }
      >();

      for (const event of sessionEvents) {
        const ts = Date.parse(event.timestamp);
        if (ts < earliestTimestamp) earliestTimestamp = ts;
        if (ts > latestTimestamp) latestTimestamp = ts;

        if (event.type === "page_view") pageViews += 1;
        if (event.completed === true) completed = true;
        if ((event.scrollDepth ?? 0) > maxScrollDepth) {
          maxScrollDepth = event.scrollDepth ?? 0;
        }
        if (event.type === "section_leave") {
          durationMs += event.durationMs ?? 0;
        }
        if (
          MEANINGFUL_EVENT_TYPES.has(event.type) ||
          (event.type === "section_leave" && (event.durationMs ?? 0) >= 10_000)
        ) {
          meaningful = true;
        }

        if (event.section) {
          const current = sectionIncrements.get(event.section) ?? {
            views: 0,
            durationMs: 0,
          };
          if (event.type === "section_view") current.views += 1;
          if (event.type === "section_leave") {
            current.durationMs += event.durationMs ?? 0;
          }
          sectionIncrements.set(event.section, current);
        }
      }

      const increments: Record<string, number> = {
        eventCount: sessionEvents.length,
        pageViews,
        durationMs,
      };

      for (const [section, values] of sectionIncrements) {
        increments[`sections.${section}.views`] = values.views;
        increments[`sections.${section}.durationMs`] = values.durationMs;
      }

      const setOnInsert: Record<string, unknown> = {
        sessionId,
        visitorId: first.visitorId,
        startedAt: new Date(earliestTimestamp),
        source: detectSource(utmSource, referrer),
        referrer,
        browser,
        device,
        ...(country ? { country } : {}),
        ...(!meaningful ? { bounced: true } : {}),
      };

      const set: Record<string, unknown> = {
        ...(completed ? { completed: true } : {}),
        ...(meaningful ? { bounced: false } : {}),
      };

      await db.collection("analytics_sessions").updateOne(
        { sessionId },
        {
          $setOnInsert: setOnInsert,
          ...(Object.keys(set).length > 0 ? { $set: set } : {}),
          $max: {
            lastSeenAt: new Date(latestTimestamp),
            maxScrollDepth,
          },
          $inc: increments,
        },
        { upsert: true },
      );
    }),
  );

  return new NextResponse(null, { status: 204 });
}
