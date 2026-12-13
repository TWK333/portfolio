import "server-only";

import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/db/mongodb";
import { brandFields, brandImagePath, type BrandField } from "./branding";

// Resolve all three overrides together. A missing file should only reset its own slot.
export async function missingBrandImages(settings: Record<BrandField, string>) {
  const keys = brandFields.filter((key) => settings[key]);
  if (!keys.length) return [];
  const ids = keys
    .map((key) => settings[key])
    .filter((url) => brandImagePath.test(url))
    .map((url) => new ObjectId(url.split("/").pop()));
  const db = await getDatabase();
  const files = await db
    .collection("media.files")
    .find(
      { _id: { $in: ids }, "metadata.contentType": /^image\// },
      { projection: { _id: 1 } },
    )
    .toArray();
  const available = new Set(files.map((file) => "/api/media/" + file._id));
  return keys.filter((key) => !available.has(settings[key]));
}

export async function mediaReferences() {
  const db = await getDatabase();
  const [sections, settings] = await Promise.all([
    db
      .collection("content")
      .find({}, { projection: { key: 1, data: 1 } })
      .toArray(),
    db
      .collection("settings")
      .findOne({ key: "site" }, { projection: { data: 1 } }),
  ]);
  const refs = new Map<string, Set<string>>();
  function visit(value: unknown, location: string) {
    if (typeof value === "string") {
      const id = value
        .match(
          /^(?:https?:\/\/[^/]+)?\/api\/media\/([0-9a-f]{24})\/?(?:[?#].*)?$/i,
        )?.[1]
        ?.toLowerCase();
      if (!id) return;
      const locations = refs.get(id) ?? new Set<string>();
      locations.add(location);
      refs.set(id, locations);
    } else if (value && typeof value === "object") {
      for (const item of Object.values(value)) visit(item, location);
    }
  }
  for (const section of sections)
    visit(section.data, "Content / " + section.key);
  for (const [field, value] of Object.entries(settings?.data ?? {}))
    visit(value, "Settings / " + field);
  return refs;
}
