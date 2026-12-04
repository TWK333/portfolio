import type { CSSProperties } from "react";
import Link from "next/link";
import { FiArrowUpRight, FiInbox } from "react-icons/fi";

import { AdminNotice } from "@/components/admin/ui/AdminNotice";
import { AdminPageHeader } from "@/components/admin/ui/AdminPageHeader";
import type { AnalyticsDashboardData } from "@/lib/analytics/dashboard";
import {
  buildTrendSeries,
  formatDuration,
  pluralize,
} from "@/lib/analytics/format";

// Target benchmark for scaling the average session bar (2 minutes = 100%).
const TARGET_SESSION_MS = 120_000;

export function AdminOverview({
  data,
  unreadMessages = 0,
}: {
  data: AnalyticsDashboardData;
  unreadMessages?: number;
}) {
  const hasActivity = data.overview.uniqueVisitors > 0;
  const engagement = hasActivity
    ? Math.max(0, Math.round(100 - data.overview.bounceRate))
    : 0;
  const topSection = data.sections.toSorted((a, b) => b.views - a.views)[0];
  const trendSeries = buildTrendSeries(data.generatedDate, data.trend, 7);
  const maximumVisits = Math.max(
    ...trendSeries.map((item) => item.visitors),
    1,
  );

  const metrics = [
    {
      label: "Unique visitors",
      value: data.overview.uniqueVisitors,
      width: data.overview.uniqueVisitors ? 100 : 0,
    },
    {
      label: "Returning visitors",
      value: data.overview.returningVisitors,
      width: data.overview.uniqueVisitors
        ? Math.min(
            100,
            Math.round(
              (data.overview.returningVisitors / data.overview.uniqueVisitors) *
                100,
            ),
          )
        : 0,
    },
    {
      label: "Average session",
      value: formatDuration(data.overview.avgSessionMs),
      width: Math.min(
        100,
        Math.round((data.overview.avgSessionMs / TARGET_SESSION_MS) * 100),
      ),
    },
    {
      label: "Most viewed section",
      value: topSection?.views ?? 0,
      width: topSection?.views ? 100 : 0,
    },
  ];

  return (
    <section className="mc-page mc-overview">
      <AdminPageHeader
        actions={
          <>
            <Link className="mc-btn" href="/admin/messages">
              <FiInbox aria-hidden="true" />
              {unreadMessages > 0
                ? `${unreadMessages} unread`
                : "Inbox"}
            </Link>
            <a
              className="mc-btn primary"
              href="/"
              rel="noreferrer"
              target="_blank"
            >
              <FiArrowUpRight aria-hidden="true" /> View portfolio
            </a>
          </>
        }
        description="A live view of reach, attention and visitor intent — based only on recorded activity."
        eyebrow="Mission Control"
        title="Portfolio activity."
      />

      {!data.configured ? (
        <AdminNotice>
          Connect MongoDB in <code>.env.local</code> to begin collecting private
          analytics and inbox messages.
        </AdminNotice>
      ) : null}

      <div className="mc-dashboard-grid">
        <article className="mc-panel mc-overview-signal">
          <header>
            <span>Engagement</span>
            <b>Last 7 days</b>
          </header>
          <div className="mc-signal-body">
            <div
              className="mc-signal-ring"
              style={{ "--signal": `${engagement}%` } as CSSProperties}
            >
              <div>
                <strong>{hasActivity ? `${engagement}%` : "—"}</strong>
                <span>{hasActivity ? "engaged" : "no data"}</span>
              </div>
            </div>
            <div className="mc-signal-metrics">
              {metrics.map((metric) => (
                <div key={metric.label}>
                  <label>{metric.label}</label>
                  <i>
                    <b style={{ width: `${metric.width}%` }} />
                  </i>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </article>

        <div className="mc-dashboard-stats">
          <article>
            <span>Visitors today</span>
            <strong>{data.overview.todayVisitors}</strong>
            <p>{pluralize(data.overview.weeklyVisitors, "session")} this week</p>
          </article>
          <article>
            <span>Leading source</span>
            <strong>{data.sources[0]?.name ?? "No data"}</strong>
            <p>
              {data.sources[0]
                ? `${pluralize(data.sources[0].value, "recorded visit")}`
                : "Traffic data will appear here."}
            </p>
          </article>
          <article>
            <span>Top section</span>
            <strong>{topSection?.name ?? "No data"}</strong>
            <p>
              {topSection
                ? `${pluralize(topSection.views, "view")} · ${formatDuration(topSection.avgStayMs)} average stay`
                : "Section attention will appear here."}
            </p>
          </article>
        </div>

        <article className="mc-panel mc-overview-timeline">
          <header>
            <span>Attention over time</span>
            <Link href="/admin/analytics">
              Open analytics <FiArrowUpRight aria-hidden="true" />
            </Link>
          </header>
          {trendSeries.length > 0 ? (
            <div className="mc-timeline-bars">
              {trendSeries.map((item) => {
                const isEmpty = item.visitors === 0;
                const pct = isEmpty
                  ? 0
                  : Math.max(12, Math.round((item.visitors / maximumVisits) * 100));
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
              Visitor activity will appear here once the portfolio receives
              traffic.
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
