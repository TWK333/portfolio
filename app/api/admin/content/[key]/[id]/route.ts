import { NextResponse } from "next/server";

import { deleteContentItem, updateContentItem } from "@/lib/cms/repository";
import {
  isContentKey,
  isSingletonKey,
  parseContentValue,
} from "@/lib/cms/validate";
import {
  parseJsonBody,
  requireAdminSession,
  requireDatabase,
} from "@/lib/http/api";

export const runtime = "nodejs";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/admin/content/[key]/[id]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { key, id } = await context.params;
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
    const item = await updateContentItem(
      key,
      id,
      parsed.data as Record<string, unknown>,
    );
    return item
      ? NextResponse.json(item)
      : NextResponse.json({ error: "Not found." }, { status: 404 });
  } catch (error) {
    console.error(`[cms] Failed to update ${key}/${id}:`, error);
    return NextResponse.json(
      { error: "Unable to update content item." },
      { status: 503 },
    );
  }
}

export async function DELETE(
  _: Request,
  context: RouteContext<"/api/admin/content/[key]/[id]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { key, id } = await context.params;
  if (!isContentKey(key) || isSingletonKey(key)) {
    return NextResponse.json(
      { error: "Invalid content type." },
      { status: 400 },
    );
  }

  try {
    const remaining = await deleteContentItem(key, id);
    if (!remaining) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(`[cms] Failed to delete ${key}/${id}:`, error);
    return NextResponse.json(
      { error: "Unable to delete content item." },
      { status: 503 },
    );
  }
}
