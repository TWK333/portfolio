import "server-only";

import type { AnalyticsSessionDocument } from "@/lib/analytics/types";
import { getDatabase, isDatabaseConfigured } from "@/lib/db/mongodb";

export type AnalyticsRange = "today" | "yesterday" | "7d" | "30d";

const MS_PER_DAY = 86_400_000;

function utcDayStart(reference: Date, offsetDays = 0): Date {
  return new Date(
    Date.UTC(
      reference.getUTCFullYear(),
      reference.getUTCMonth(),
      reference.getUTCDate() + offsetDays,
    ),
  );
}

function getBounds(range: AnalyticsRange, now: Date): { start: Date; end: Date } {
  const todayStart = utcDayStart(now);

  if (range === "yesterday") {
    return {
      start: utcDayStart(now, -1),
      end: new Date(todayStart.getTime() - 1),
    };
  }

  if (range === "7d") {
    return { start: utcDayStart(now, -6), end: now };
  }

  if (range === "30d") {
    return { start: utcDayStart(now, -29), end: now };
  }

  return { start: todayStart, end: now };
}

type RangeFacetResult = {
  summary: Array<{
    sessions: number;
    bounced: number;
    totalDurationMs: number;
  }>;
  visitors: Array<{
    _id: string;
    count: number;
  }>;
  trend: Array<{ _id: string; visitors: number }>;
  sources: Array<{ _id: string; value: number }>;
  sections: Array<{ _id: string; views: number; durationMs: number }>;
  recent: Array<{
    sessionId: string;
    startedAt: Date;
    referrer?: string;
    source?: string;
    browser?: string;
    device?: string;
    country?: string;
    effectiveDurationMs: number;
  }>;
};

const EFFECTIVE_DURATION_EXPR = {
  $cond: [
    { $gt: [{ $ifNull: ["$durationMs", 0] }, 0] },
    "$durationMs",
    {
      $max: [
        0,
        { $subtract: ["$lastSeenAt", "$startedAt"] },
      ],
    },
  ],
};

export async function getAnalyticsDashboard(range: AnalyticsRange) {
  const now = new Date();
  const generatedDate = now.toISOString().slice(0, 10);

  if (!isDatabaseConfigured()) {
    return emptyDashboard(range, false, generatedDate);
  }

  const db = await getDatabase();
  const { start, end } = getBounds(range, now);
  const todayStart = utcDayStart(now);
  const weekStart = new Date(now.getTime() - 7 * MS_PER_DAY);
  const monthStart = new Date(now.getTime() - 30 * MS_PER_DAY);
  const heatmapStart = utcDayStart(now, -89);
  const collection = db.collection<AnalyticsSessionDocument>("analytics_sessions");

  const [facetRows, totalVisitorsResult, today, week, month, heatmapDocs] =
    await Promise.all([
      collection
        .aggregate<RangeFacetResult>([
          { $match: { startedAt: { $gte: start, $lte: end } } },
          {
            $addFields: {
              effectiveDurationMs: EFFECTIVE_DURATION_EXPR,
            },
          },
          {
            $facet: {
              summary: [
                {
                  $group: {
                    _id: null,
                    sessions: { $sum: 1 },
                    bounced: {
                      $sum: { $cond: [{ $eq: ["$bounced", true] }, 1, 0] },
                    },
                    totalDurationMs: { $sum: "$effectiveDurationMs" },
                  },
                },
              ],
              visitors: [
                {
                  $group: {
                    _id: "$visitorId",
                    count: { $sum: 1 },
                  },
                },
              ],
              trend: [
                {
                  $group: {
                    _id: {
                      $dateToString: { format: "%Y-%m-%d", date: "$startedAt" },
                    },
                    visitors: { $sum: 1 },
                  },
                },
                { $sort: { _id: 1 } },
              ],
              sources: [
                {
                  $group: {
                    _id: {
                      $cond: [
                        { $gt: [{ $strLenCP: { $ifNull: ["$source", ""] } }, 0] },
                        "$source",
                        "Unknown",
                      ],
                    },
                    value: { $sum: 1 },
                  },
                },
                { $sort: { value: -1 } },
              ],
              sections: [
                {
                  $project: {
                    sectionEntries: {
                      $objectToArray: { $ifNull: ["$sections", {}] },
                    },
                  },
                },
                { $unwind: "$sectionEntries" },
                {
                  $group: {
                    _id: "$sectionEntries.k",
                    views: { $sum: { $ifNull: ["$sectionEntries.v.views", 0] } },
                    durationMs: {
                      $sum: { $ifNull: ["$sectionEntries.v.durationMs", 0] },
                    },
                  },
                },
                { $sort: { views: -1 } },
              ],
              recent: [
                { $sort: { startedAt: -1 } },
                { $limit: 50 },
                {
                  $project: {
                    _id: 0,
                    sessionId: 1,
                    startedAt: 1,
                    referrer: 1,
                    source: 1,
                    browser: 1,
                    device: 1,
                    country: 1,
                    effectiveDurationMs: 1,
                  },
                },
              ],
            },
          },
        ])
        .toArray(),
      collection
        .aggregate<{ count: number }>([
          { $group: { _id: "$visitorId" } },
          { $count: "count" },
        ])
        .toArray(),
      collection.countDocuments({ startedAt: { $gte: todayStart } }),
      collection.countDocuments({ startedAt: { $gte: weekStart } }),
      collection.countDocuments({ startedAt: { $gte: monthStart } }),
      collection
        .aggregate<{ _id: string; visitors: number }>([
          { $match: { startedAt: { $gte: heatmapStart, $lte: now } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$startedAt" },
              },
              visitors: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
        .toArray(),
    ]);

  const facet = facetRows[0] ?? {
    summary: [],
    visitors: [],
    trend: [],
    sources: [],
    sections: [],
    recent: [],
  };

  const summary = facet.summary[0] ?? {
    sessions: 0,
    bounced: 0,
    totalDurationMs: 0,
  };
  const totalVisitors = totalVisitorsResult[0]?.count ?? 0;
  const uniqueVisitors = facet.visitors.length;

  let returningVisitors = 0;
  if (uniqueVisitors > 0) {
    const singleSessionVisitorIds = facet.visitors
      .filter((entry) => entry.count === 1)
      .map((entry) => entry._id);
    const multiSessionCount = uniqueVisitors - singleSessionVisitorIds.length;

    const priorCountResult =
      singleSessionVisitorIds.length > 0
        ? await collection
            .aggregate<{ count: number }>([
              {
                $match: {
                  visitorId: { $in: singleSessionVisitorIds },
                  startedAt: { $lt: start },
                },
              },
              { $group: { _id: "$visitorId" } },
              { $count: "count" },
            ])
            .toArray()
        : [];

    returningVisitors = multiSessionCount + (priorCountResult[0]?.count ?? 0);
  }

  const avgSessionMs = summary.sessions
    ? summary.totalDurationMs / summary.sessions
    : 0;

  return {
    configured: true,
    range,
    generatedDate,
    overview: {
      totalVisitors,
      todayVisitors: today,
      weeklyVisitors: week,
      monthlyVisitors: month,
      uniqueVisitors,
      returningVisitors,
      avgSessionMs: Math.round(avgSessionMs),
      bounceRate: summary.sessions
        ? Math.round((summary.bounced / summary.sessions) * 1000) / 10
        : 0,
    },
    trend: facet.trend.map((item) => ({
      date: item._id,
      visitors: item.visitors,
    })),
    heatmap: heatmapDocs.map((entry) => ({
      date: entry._id,
      visitors: entry.visitors,
    })),
    sources: facet.sources.map((item) => ({
      name: item._id,
      value: item.value,
    })),
    sections: facet.sections.map((item) => ({
      name: item._id,
      views: item.views,
      avgStayMs: item.views ? Math.round(item.durationMs / item.views) : 0,
    })),
    recent: facet.recent.map((session) => ({
      sessionId: session.sessionId,
      visitTime: session.startedAt.toISOString(),
      referrer: session.referrer || session.source || "Direct",
      browser: session.browser || "Other",
      device: session.device || "Desktop",
      country: session.country ?? "—",
      durationMs: Math.round(session.effectiveDurationMs || 0),
    })),
  };
}

function emptyDashboard(
  range: AnalyticsRange,
  configured: boolean,
  generatedDate: string,
) {
  return {
    configured,
    range,
    generatedDate,
    overview: {
      totalVisitors: 0,
      todayVisitors: 0,
      weeklyVisitors: 0,
      monthlyVisitors: 0,
      uniqueVisitors: 0,
      returningVisitors: 0,
      avgSessionMs: 0,
      bounceRate: 0,
    },
    trend: [] as Array<{ date: string; visitors: number }>,
    heatmap: [] as Array<{ date: string; visitors: number }>,
    sources: [] as Array<{ name: string; value: number }>,
    sections: [] as Array<{ name: string; views: number; avgStayMs: number }>,
    recent: [] as Array<{
      sessionId: string;
      visitTime: string;
      referrer: string;
      browser: string;
      device: string;
      country: string;
      durationMs: number;
    }>,
  };
}

export type AnalyticsDashboardData = Awaited<
  ReturnType<typeof getAnalyticsDashboard>
>;
