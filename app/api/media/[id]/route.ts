import { NextResponse } from "next/server";

import { getDatabase, isDatabaseConfigured } from "@/lib/db/mongodb";
import { getMediaBucket, safeFilename, safeObjectId } from "@/lib/media/repository";

export const runtime = "nodejs";

export async function GET(
  _: Request,
  context: RouteContext<"/api/media/[id]">,
) {
  if (!isDatabaseConfigured()) {
    return new NextResponse("Not found", { status: 404 });
  }

  const id = safeObjectId((await context.params).id);
  if (!id) {
    return new NextResponse("Not found", { status: 404 });
  }

  try {
    const db = await getDatabase();
    const file = await db.collection("media.files").findOne({ _id: id });
    if (!file) {
      return new NextResponse("Not found", { status: 404 });
    }

    const bucket = await getMediaBucket();
    const stream = bucket.openDownloadStream(id);
    const webStream = new ReadableStream<Uint8Array>({
      start(controller) {
        stream.on("data", (chunk: Buffer) =>
          controller.enqueue(new Uint8Array(chunk)),
        );
        stream.on("end", () => controller.close());
        stream.on("error", (error) => controller.error(error));
      },
      cancel() {
        stream.destroy();
      },
    });

    const contentType =
      typeof file.metadata?.contentType === "string"
        ? file.metadata.contentType
        : "application/octet-stream";
    const filename = safeFilename(String(file.filename ?? "asset"));

    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Length": String(file.length),
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };

    if (contentType === "application/pdf") {
      headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
    }

    return new NextResponse(webStream, { headers });
  } catch (error) {
    console.error("[media] Failed to stream media asset:", error);
    return new NextResponse("Service unavailable", { status: 503 });
  }
}
