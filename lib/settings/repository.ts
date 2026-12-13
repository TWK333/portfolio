import "server-only";

import { missingBrandImages } from "@/lib/media/references";
import { cache } from "react";

import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";
import { defaultSiteSettings } from "@/lib/settings/defaults";
import { isPortfolioDesign, type SiteSettings } from "@/lib/settings/types";

// Local development can switch designs even when no MongoDB is configured.
export function usesLocalSettings() {
  return process.env.NODE_ENV === "development" && !isDatabaseConfigured();
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (usesLocalSettings()) {
    const { readLocalSettings } = await import("./local");
    return readLocalSettings();
  }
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

  const storedData = doc.data as Partial<SiteSettings>;
  const settings = {
    ...structuredClone(defaultSiteSettings),
    ...storedData,
    designVersion: isPortfolioDesign(storedData.designVersion)
      ? storedData.designVersion
      : defaultSiteSettings.designVersion,
    social: { ...defaultSiteSettings.social, ...storedData.social },
  };
  for (const key of await missingBrandImages(settings)) settings[key] = "";
  return settings;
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

export async function saveSiteSettings(
  data: SiteSettings,
): Promise<SiteSettings> {
  if (usesLocalSettings()) {
    const { writeLocalSettings } = await import("./local");
    return writeLocalSettings(data);
  }
  await ensureDatabaseIndexes();
  const db = await getDatabase();
  const now = new Date();
  await db.collection("settings").updateOne(
    { key: "site" },
    {
      $set: { key: "site", data, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  return data;
}
