import "server-only";

import { mediaReferences } from "./references";
import { GridFSBucket, ObjectId } from "mongodb";

import { getDatabase, isDatabaseConfigured } from "@/lib/db/mongodb";
import { MEDIA_KINDS, type MediaAsset, type MediaKind } from "@/lib/media/types";

export const ALLOWED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "application/pdf",
]);

const MEDIA_KIND_SET = new Set<string>(MEDIA_KINDS);

export function isMediaKind(value: unknown): value is MediaKind {
  return typeof value === "string" && MEDIA_KIND_SET.has(value);
}

export function maxSizeFor(type: string): number {
  return type === "application/pdf" ? 12 * 1024 * 1024 : 8 * 1024 * 1024;
}

export async function getMediaBucket(): Promise<GridFSBucket> {
  return new GridFSBucket(await getDatabase(), { bucketName: "media" });
}

export function safeObjectId(value: string): ObjectId | null {
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
}

export function safeFilename(value: string): string {
  return (
    value
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 120) || "asset"
  );
}

export async function listMediaAssets(limit = 200): Promise<MediaAsset[]> {
  if (!isDatabaseConfigured()) return [];

  const db = await getDatabase();
  const [refs,files] = await Promise.all([mediaReferences(),db
    .collection("media.files")
    .find({})
    .sort({ uploadDate: -1 })
    .limit(limit)
    .toArray()]);

  return files.map((file) => ({
    id: String(file._id),
    usedBy: [...(refs.get(String(file._id)) ?? [])],
    filename: String(file.filename ?? "asset"),
    contentType:
      typeof file.metadata?.contentType === "string"
        ? file.metadata.contentType
        : "application/octet-stream",
    kind:
      typeof file.metadata?.kind === "string" ? file.metadata.kind : "image",
    size: typeof file.length === "number" ? file.length : 0,
    uploadedAt:
      file.uploadDate instanceof Date
        ? file.uploadDate.toISOString()
        : undefined,
    url: `/api/media/${file._id}`,
  }));
}

export async function uploadMediaAsset(options: {
  buffer: Buffer;
  filename: string;
  contentType: string;
  kind: MediaKind;
  size: number;
}): Promise<MediaAsset> {
  const filename = safeFilename(options.filename);
  const bucket = await getMediaBucket();
  const upload = bucket.openUploadStream(filename, {
    metadata: {
      contentType: options.contentType,
      kind: options.kind,
      originalName: filename,
    },
  });

  await new Promise<void>((resolve, reject) => {
    upload.once("error", reject);
    upload.once("finish", () => resolve());
    upload.end(options.buffer);
  });

  return {
    id: String(upload.id),
    filename,
    contentType: options.contentType,
    kind: options.kind,
    size: options.size,
    uploadedAt: new Date().toISOString(),
    url: `/api/media/${upload.id}`,
  };
}
