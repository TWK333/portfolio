export const ANALYTICS_EVENT_TYPES = [
  "page_view",
  "section_view",
  "section_leave",
  "button_click",
  "download_resume",
  "contact_click",
  "external_link_click",
  "scroll_depth",
  "page_complete",
] as const;

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number];

export type AnalyticsEventInput = {
  type: AnalyticsEventType;
  sessionId: string;
  visitorId: string;
  timestamp: string;
  path: string;
  section?: string;
  target?: string;
  durationMs?: number;
  scrollDepth?: number;
  completed?: boolean;
  referrer?: string;
  utmSource?: string;
};

export type AnalyticsSessionDocument = {
  sessionId: string;
  visitorId: string;
  startedAt: Date;
  lastSeenAt: Date;
  durationMs: number;
  pageViews: number;
  eventCount: number;
  bounced: boolean;
  maxScrollDepth: number;
  completed: boolean;
  source: string;
  referrer: string;
  browser: string;
  device: string;
  country?: string;
  sections: Record<string, { views: number; durationMs: number }>;
};
