import { mediaReferences } from "@/lib/media/references";
import { NextResponse } from "next/server";

import { requireAdminSession, requireDatabase } from "@/lib/http/api";
import { getMediaBucket, safeObjectId } from "@/lib/media/repository";

export const runtime = "nodejs";

export async function DELETE(
  _: Request,
  context: RouteContext<"/api/admin/media/[id]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const id = safeObjectId((await context.params).id);
  if (!id) {
    return NextResponse.json({ error: "Invalid media id." }, { status: 400 });
  }

  try {
    const refs = (await mediaReferences()).get(id.toHexString());
    if (refs?.size)
      return NextResponse.json(
        { error: "Replace this file first in " + [...refs].join(", ") + "." },
        { status: 409 },
      );
    const bucket = await getMediaBucket();
    await bucket.delete(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("File not found")) {
      return NextResponse.json({ error: "Media not found." }, { status: 404 });
    }
    console.error("[media] Failed to delete media asset:", error);
    return NextResponse.json(
      { error: "Unable to delete media right now." },
      { status: 503 },
    );
  }
}
