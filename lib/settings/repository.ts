import "server-only";

import { cache } from "react";

import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import type { SiteSettings } from "@/lib/settings/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isDatabaseConfigured()) {
    return structuredClone(defaultSiteSettings);
  }

  const db = await getDatabase();
  const doc = await db
    .collection<{ key: string; data: SiteSettings }>("settings")
    .findOne({ key: "site" });

  if (!doc?.data) {
    return structuredClone(defaultSiteSettings);
  }

  return {
    ...structuredClone(defaultSiteSettings),
    ...doc.data,
    social: { ...defaultSiteSettings.social, ...doc.data.social },
  };
}

/**
 * Per-request cached reader for layouts and public pages so generateMetadata,
 * RootLayout, and Home share a single DB lookup and survive transient outages.
 */
export const getCachedSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    return await getSiteSettings();
  } catch (error) {
    console.error("[settings] Falling back to static default settings:", error);
    return structuredClone(defaultSiteSettings);
  }
});

export async function saveSiteSettings(data: SiteSettings): Promise<SiteSettings> {
  await ensureDatabaseIndexes();
  const db = await getDatabase();
  const now = new Date();
  await db.collection("settings").updateOne(
    { key: "site" },
    { $set: { key: "site", data, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  );
  return data;
}
