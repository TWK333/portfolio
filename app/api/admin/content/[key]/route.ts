import { NextResponse } from "next/server";

import {
  addContentItem,
  getPortfolioContent,
  replaceContent,
} from "@/lib/cms/repository";
import type { PortfolioContent } from "@/lib/cms/types";
import {
  isContentKey,
  isSingletonKey,
  parseContentList,
  parseContentValue,
} from "@/lib/cms/validate";
import {
  parseJsonBody,
  requireAdminSession,
  requireDatabase,
} from "@/lib/http/api";

export const runtime = "nodejs";

export async function GET(
  _: Request,
  context: RouteContext<"/api/admin/content/[key]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const { key } = await context.params;
  if (!isContentKey(key)) {
    return NextResponse.json(
      { error: "Unknown content type." },
      { status: 404 },
    );
  }

  try {
    return NextResponse.json((await getPortfolioContent())[key]);
  } catch (error) {
    console.error(`[cms] Failed to fetch ${key}:`, error);
    return NextResponse.json(
      { error: "Unable to load content." },
      { status: 503 },
    );
  }
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/admin/content/[key]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { key } = await context.params;
  const body = await parseJsonBody<{ data?: unknown }>(request);

  if (!isContentKey(key) || !body) {
    return NextResponse.json(
      { error: "Invalid content request." },
      { status: 400 },
    );
  }

  const parsed = isSingletonKey(key)
    ? parseContentValue(key, body.data)
    : parseContentList(key, body.data);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const saved = await replaceContent(
      key,
      parsed.data as PortfolioContent[typeof key],
    );
    return NextResponse.json(saved);
  } catch (error) {
    console.error(`[cms] Failed to replace ${key}:`, error);
    return NextResponse.json(
      { error: "Unable to save content." },
      { status: 503 },
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext<"/api/admin/content/[key]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { key } = await context.params;
  const body = await parseJsonBody<{ data?: unknown }>(request);

  if (!isContentKey(key) || isSingletonKey(key) || !body) {
    return NextResponse.json(
      { error: "Invalid content request." },
      { status: 400 },
    );
  }

  const parsed = parseContentValue(key, body.data);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const created = await addContentItem(
      key,
      parsed.data as Record<string, unknown>,
    );
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error(`[cms] Failed to add item to ${key}:`, error);
    return NextResponse.json(
      { error: "Unable to create content item." },
      { status: 503 },
    );
  }
}
