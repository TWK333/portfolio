import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { defaultSiteSettings } from "./defaults";
import type { SiteSettings } from "./types";
import { siteSettingsSchema } from "./validate";

const directory = join(process.cwd(), ".portfolio-local");
const file = join(directory, "settings.json");

export async function readLocalSettings(): Promise<SiteSettings> {
  try {
    const text = await readFile(file, "utf8");
    return siteSettingsSchema.parse(JSON.parse(text));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return structuredClone(defaultSiteSettings);
    }
    throw error;
  }
}

export async function writeLocalSettings(data: SiteSettings) {
  await mkdir(directory, { recursive: true });
  const temp = join(directory, randomUUID());
  await writeFile(temp, JSON.stringify(data, null, 2));
  await rename(temp, file);
  return data;
}
