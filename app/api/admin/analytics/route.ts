import { NextResponse } from "next/server";

import {
  getAnalyticsDashboard,
  type AnalyticsRange,
} from "@/lib/analytics/dashboard";
import { requireAdminSession } from "@/lib/http/api";

export const runtime = "nodejs";

const RANGES = new Set<AnalyticsRange>(["today", "yesterday", "7d", "30d"]);

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const raw = new URL(request.url).searchParams.get("range") as
    | AnalyticsRange
    | null;
  const range = raw && RANGES.has(raw) ? raw : "7d";

  try {
    return NextResponse.json(await getAnalyticsDashboard(range));
  } catch (error) {
    console.error("[analytics] Failed to query dashboard:", error);
    return NextResponse.json(
      { error: "Unable to load analytics right now." },
      { status: 503 },
    );
  }
}
