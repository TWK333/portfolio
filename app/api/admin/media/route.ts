import { optimizeImage } from "@/lib/media/optimize";
import { NextResponse } from "next/server";

import { requireAdminSession, requireDatabase } from "@/lib/http/api";
import {
  ALLOWED_MEDIA_TYPES,
  isMediaKind,
  listMediaAssets,
  maxSizeFor,
  uploadMediaAsset,
} from "@/lib/media/repository";
import { matchesDeclaredMediaType } from "@/lib/media/validate";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  try {
    return NextResponse.json(await listMediaAssets());
  } catch (error) {
    console.error("[media] Failed to list media assets:", error);
    return NextResponse.json(
      { error: "Unable to load media assets." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload request." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  const kind = form.get("kind");

  if (!(file instanceof File) || !isMediaKind(kind)) {
    return NextResponse.json(
      { error: "Choose a valid file and asset type." },
      { status: 400 },
    );
  }

  if (
    !ALLOWED_MEDIA_TYPES.has(file.type) ||
    (kind === "resume" && file.type !== "application/pdf") ||
    (kind !== "resume" && !file.type.startsWith("image/"))
  ) {
    return NextResponse.json(
      { error: "Unsupported file type for the selected asset category." },
      { status: 415 },
    );
  }

  if (file.size === 0 || file.size > maxSizeFor(file.type)) {
    return NextResponse.json(
      { error: "File is empty or exceeds the size limit." },
      { status: 413 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesDeclaredMediaType(buffer, file.type)) {
    return NextResponse.json(
      { error: "File contents do not match the declared type." },
      { status: 415 },
    );
  }

  let payload = {
    buffer: buffer as Buffer,
    filename: file.name,
    contentType: file.type,
  };
  if (kind !== "resume") {
    try {
      payload = await optimizeImage(buffer, file.name);
    } catch {
      return NextResponse.json(
        { error: "Choose a valid still image up to 50 megapixels." },
        { status: 415 },
      );
    }
  }
  try {
    const asset = await uploadMediaAsset({
      ...payload,
      kind,
      size: payload.buffer.length,
    });
    return NextResponse.json(asset, { status: 201 });
  } catch (error) {
    console.error("[media] Failed to store media upload:", error);
    return NextResponse.json(
      { error: "Unable to upload media right now." },
      { status: 503 },
    );
  }
}
