"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
} from "react";
import { FiDownload } from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import { AdminPanel } from "@/components/admin/ui/AdminPanel";
import type {
  AnalyticsDashboardData,
  AnalyticsRange,
} from "@/lib/analytics/dashboard";
import {
  buildTrendSeries,
  formatDuration,
  pluralize,
} from "@/lib/analytics/format";
import { adminFetch } from "@/lib/http/admin-client";

const ranges: Array<{ label: string; value: AnalyticsRange }> = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "7 days", value: "7d" },
  { label: "30 days", value: "30d" },
];

function buildHeatmapDays(
  generatedDate: string,
  entries: Array<{ date: string; visitors: number }>,
) {
  const byDate = new Map(entries.map((item) => [item.date, item.visitors]));
  const maximum = Math.max(...entries.map((item) => item.visitors), 1);
  const [year, month, day] = generatedDate.split("-").map(Number);
  const anchorMs = Date.UTC(year || 1970, (month || 1) - 1, day || 1);

  return Array.from({ length: 90 }, (_, index) => {
    const key = new Date(anchorMs - (89 - index) * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const visits = byDate.get(key) ?? 0;
    return {
      key,
      opacity: visits ? Math.max(0.14, visits / maximum) : 0.04,
      visits,
    };
  });
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function formatUtcTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

export function AnalyticsDashboard({
  initialData,
}: {
  initialData: AnalyticsDashboardData;
}) {
  const [data, setData] = useState(initialData);
  const [range, setRange] = useState<AnalyticsRange>(initialData.range);
  const [state, setState] = useState<"ready" | "loading" | "error">("ready");
  const [, startTransition] = useTransition();
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const heatmap = useMemo(
    () => buildHeatmapDays(data.generatedDate, data.heatmap),
    [data.generatedDate, data.heatmap],
  );

  const totalSourceVisits = useMemo(
    () => data.sources.reduce((sum, item) => sum + item.value, 0),
    [data.sources],
  );
  const maxSectionViews = useMemo(
    () => Math.max(...data.sections.map((item) => item.views), 1),
    [data.sections],
  );
  const trendSeries = useMemo(() => {
    const windowDays =
      data.range === "30d" ? 14 : data.range === "7d" ? 7 : 1;
    return buildTrendSeries(data.generatedDate, data.trend, windowDays);
  }, [data.generatedDate, data.range, data.trend]);
  const maxTrendVisits = useMemo(
    () => Math.max(...trendSeries.map((item) => item.visitors), 1),
    [trendSeries],
  );

  const journey = [
    ["Landing", "Unique visitors in period", data.overview.uniqueVisitors],
    [
      "Section discovery",
      "Total recorded section views",
      data.sections.reduce((sum, item) => sum + item.views, 0),
    ],
    [
      "Project attention",
      "Projects section activity",
      data.sections.find((item) => item.name.toLowerCase().includes("project"))
        ?.views ?? 0,
    ],
    ["Repeat interest", "Returning visitors", data.overview.returningVisitors],
  ] as const;

  const kpis = [
    {
      label: "All-time unique",
      value: data.overview.totalVisitors,
      note: `${data.overview.uniqueVisitors} in range`,
    },
    {
      label: "Today",
      value: data.overview.todayVisitors,
      note: "Sessions today",
    },
    {
      label: "Last 7 days",
      value: data.overview.weeklyVisitors,
      note: "Rolling 7d sessions",
    },
    {
      label: "Last 30 days",
      value: data.overview.monthlyVisitors,
      note: "Rolling 30d sessions",
    },
    {
      label: "Avg session",
      value: formatDuration(data.overview.avgSessionMs),
      note: "Recorded dwell",
    },
    {
      label: "Bounce rate",
      value: `${data.overview.bounceRate}%`,
      note: `${data.overview.returningVisitors} returning`,
    },
  ];

  const load = useCallback(
    async (nextRange: AnalyticsRange) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setState("loading");

      try {
        const response = await adminFetch(
          `/api/admin/analytics?range=${nextRange}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          setState("error");
          return;
        }
        const nextData = (await response.json()) as AnalyticsDashboardData;
        startTransition(() => setData(nextData));
        setState("ready");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setState("error");
      }
    },
    [startTransition],
  );

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    triggerDownload(
      `portfolio-analytics-${data.range}-${data.generatedDate}.json`,
      JSON.stringify(data, null, 2),
      "application/json",
    );
  };

  const exportCsv = () => {
    const header = [
      "Visit Time (UTC)",
      "Source / Referrer",
      "Browser",
      "Device",
      "Country",
      "Duration (ms)",
    ].join(",");
    const rows = data.recent.map((row) =>
      [
        row.visitTime,
        row.referrer,
        row.browser,
        row.device,
        row.country,
        row.durationMs,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
    triggerDownload(
      `portfolio-visitors-${data.range}-${data.generatedDate}.csv`,
      [header, ...rows].join("\n"),
      "text/csv;charset=utf-8",
    );
  };

  return (
    <section className="mc-page mc-analytics">
      <AdminPageHeader
        actions={
          <div className="mc-analytics-actions">
            <div className="mc-range" aria-label="Analytics date range">
              {ranges.map((item) => (
                <button
                  className={range === item.value ? "active" : ""}
                  key={item.value}
                  onClick={() => {
                    setRange(item.value);
                    void load(item.value);
                  }}
                  type="button"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              className="mc-btn"
              disabled={!data.configured || state === "loading"}
              onClick={exportJson}
              type="button"
            >
              <FiDownload aria-hidden="true" /> Export JSON
            </button>
            <button
              className="mc-btn"
              disabled={!data.configured || state === "loading"}
              onClick={exportCsv}
              type="button"
            >
              <FiDownload aria-hidden="true" /> Export CSV
            </button>
          </div>
        }
        description="Privacy-preserving traffic, section attention, source attribution, and anonymous session history."
        eyebrow="Analytics"
        title="See how visitors engage."
      />

      {!data.configured ? (
        <AdminNotice>
          Connect MongoDB in <code>.env.local</code> to begin collecting private
          analytics.
        </AdminNotice>
      ) : null}

      {state === "error" ? (
        <AdminNotice tone="error">
          Analytics could not be loaded. Check the database connection and retry.
        </AdminNotice>
      ) : null}

      <div className="mc-kpi-strip" aria-label="Key visitor metrics">
        {kpis.map((item) => (
          <article className="mc-kpi-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            <small>{item.note}</small>
          </article>
        ))}
      </div>

      <div
        className={
          state === "loading" ? "mc-analytics-grid loading" : "mc-analytics-grid"
        }
        aria-busy={state === "loading"}
      >
        <AdminPanel
          className="mc-analytics-heatmap"
          meta={`${pluralize(data.overview.uniqueVisitors, "unique visitor")} in range`}
          subtitle="Rolling 90-day activity density"
          title="Engaged visits"
        >
          <div
            className="mc-heatmap"
            aria-label="Engaged visits over the last 90 days"
          >
            {heatmap.map((cell) => (
              <i
                key={cell.key}
                style={{ "--heat": cell.opacity } as CSSProperties}
                title={`${cell.key}: ${pluralize(cell.visits, "visit")}`}
              />
            ))}
          </div>
          <div className="mc-heatmap-foot">
            <span>
              {heatmap[0]?.key} — {heatmap[heatmap.length - 1]?.key}
            </span>
            <div className="mc-heatmap-legend" aria-hidden="true">
              <span>Less</span>
              {[0.06, 0.22, 0.45, 0.72, 1].map((heat) => (
                <i key={heat} style={{ "--heat": heat } as CSSProperties} />
              ))}
              <span>More</span>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel
          className="mc-analytics-breakdown"
          meta={pluralize(totalSourceVisits, "session")}
          subtitle="UTM campaign and referrer attribution"
          title="Traffic sources"
        >
          {data.sources.length > 0 ? (
            <div className="mc-bar-list">
              {data.sources.map((source) => {
                const pct = totalSourceVisits
                  ? Math.round((source.value / totalSourceVisits) * 100)
                  : 0;
                return (
                  <div className="mc-bar-item" key={source.name}>
                    <div className="mc-bar-row">
                      <b>{source.name}</b>
                      <span>
                        {source.value} ({pct}%)
                      </span>
                    </div>
                    <div className="mc-bar-track">
                      <i style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mc-bar-empty">No source data in this range.</p>
          )}
        </AdminPanel>

        <AdminPanel
          className="mc-analytics-breakdown"
          meta={pluralize(data.sections.length, "section")}
          subtitle="Views and average stay time per section"
          title="Section attention"
        >
          {data.sections.length > 0 ? (
            <div className="mc-bar-list">
              {data.sections.map((section) => {
                const width = Math.max(
                  6,
                  Math.round((section.views / maxSectionViews) * 100),
                );
                return (
                  <div className="mc-bar-item" key={section.name}>
                    <div className="mc-bar-row">
                      <b>{section.name}</b>
                      <span>
                        {pluralize(section.views, "view")} ·{" "}
                        {formatDuration(section.avgStayMs)}
                      </span>
                    </div>
                    <div className="mc-bar-track">
                      <i style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="mc-bar-empty">No section attention recorded yet.</p>
          )}
        </AdminPanel>

        <AdminPanel
          className="mc-analytics-journey"
          subtitle="Selected period"
          title="Conversion journey"
        >
          {journey.map(([title, description, value], index) => (
            <div className="mc-journey-step" key={title}>
              <i>{String(index + 1).padStart(2, "0")}</i>
              <div>
                <b>{title}</b>
                <span>{description}</span>
              </div>
              <strong>{value}</strong>
            </div>
          ))}
        </AdminPanel>

        <AdminPanel
          className="mc-analytics-journey"
          subtitle="Daily sessions in selected period"
          title="Daily trend"
        >
          {trendSeries.length > 0 ? (
            <div className="mc-timeline-bars">
              {trendSeries.map((item) => {
                const isEmpty = item.visitors === 0;
                const pct = isEmpty
                  ? 0
                  : Math.max(
                      12,
                      Math.round((item.visitors / maxTrendVisits) * 100),
                    );
                return (
                  <div key={item.date}>
                    <div className="mc-timeline-track">
                      <i
                        className={isEmpty ? "is-empty" : undefined}
                        style={isEmpty ? undefined : { height: `${pct}%` }}
                      />
                    </div>
                    <b className={isEmpty ? "is-empty" : undefined}>
                      {item.visitors}
                    </b>
                    <span>{item.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mc-overview-empty">
              No daily sessions recorded in this period.
            </div>
          )}
        </AdminPanel>

        <AdminPanel
          className="mc-analytics-recent"
          meta={`${pluralize(data.recent.length, "latest session")}`}
          subtitle="Coarse browser, device, source, country, and dwell time — zero IP or PII stored"
          title="Recent anonymous visitors"
        >
          {data.recent.length > 0 ? (
            <div className="mc-table-wrap">
              <table className="mc-table">
                <thead>
                  <tr>
                    <th>Visit time</th>
                    <th>Source / Referrer</th>
                    <th>Browser</th>
                    <th>Device</th>
                    <th>Country</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((row) => (
                    <tr key={row.sessionId}>
                      <td className="mono">{formatUtcTimestamp(row.visitTime)}</td>
                      <td>{row.referrer}</td>
                      <td>{row.browser}</td>
                      <td>{row.device}</td>
                      <td>{row.country}</td>
                      <td className="mono">{formatDuration(row.durationMs)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mc-bar-empty">
              No anonymous sessions recorded in this period.
            </p>
          )}
        </AdminPanel>
      </div>
    </section>
  );
}
