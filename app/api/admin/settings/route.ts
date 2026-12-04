import { NextResponse } from "next/server";

import {
  parseJsonBody,
  requireAdminSession,
  requireDatabase,
} from "@/lib/http/api";
import { getSiteSettings, saveSiteSettings } from "@/lib/settings/repository";
import { parseSettings } from "@/lib/settings/validate";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  try {
    return NextResponse.json(await getSiteSettings());
  } catch (error) {
    console.error("[settings] Failed to load settings:", error);
    return NextResponse.json(
      { error: "Unable to load settings." },
      { status: 503 },
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const body = await parseJsonBody<{ data?: unknown }>(request);
  const parsed = parseSettings(body?.data);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    return NextResponse.json(await saveSiteSettings(parsed.data));
  } catch (error) {
    console.error("[settings] Failed to save settings:", error);
    return NextResponse.json(
      { error: "Unable to save settings right now." },
      { status: 503 },
    );
  }
}
