import "server-only";

import { randomUUID } from "node:crypto";
import { cache } from "react";

import { ordered } from "@/lib/cms/presentation";
import { refreshCopy } from "@/lib/cms/refresh-copy";
import { defaultPortfolioContent } from "@/lib/cms/defaults";
import {
  CONTENT_KEYS,
  type CollectionContentKey,
  type ContentKey,
  type PortfolioContent,
} from "@/lib/cms/types";
import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";

function normalizePortfolioContent(content: PortfolioContent): PortfolioContent {
  return {
    ...content,
    experience: ordered(content.experience),
    projects: ordered(content.projects),
    skills: ordered(content.skills),
    education: ordered(content.education),
    certifications: ordered(content.certifications),
  };
}

export async function getPortfolioContent(): Promise<PortfolioContent> {
  if (!isDatabaseConfigured()) {
    return structuredClone(defaultPortfolioContent);
  }

  const db = await getDatabase();
  const docs = await db
    .collection<{
      key: ContentKey;
      data: PortfolioContent[ContentKey];
      projectSeedVersion?: number;
    }>("content")
    .find({ key: { $in: CONTENT_KEYS } })
    .toArray();

  const present = new Set(docs.map((doc) => doc.key));
  const missing = CONTENT_KEYS.filter((key) => !present.has(key));

  if (missing.length > 0) {
    await ensureDatabaseIndexes();
    const now = new Date();
    await db.collection("content").bulkWrite(
      missing.map((key) => ({
        updateOne: {
          filter: { key },
          update: {
            $setOnInsert: {
              key,
              data: structuredClone(defaultPortfolioContent[key]),
              createdAt: now,
              updatedAt: now,
            },
          },
          upsert: true,
        },
      })),
    );
  }

  const content = structuredClone(defaultPortfolioContent);
  for (const doc of docs) {
    (content[doc.key] as PortfolioContent[ContentKey]) = doc.data;
  }

  const projects = docs.find((doc) => doc.key === "projects");
  return normalizePortfolioContent(refreshCopy(content, projects?.projectSeedVersion));
}

/**
 * Per-request cached reader for public Server Components with resilient
 * fallback to verified static defaults when MongoDB is unreachable.
 */
export const getCachedPortfolioContent = cache(
  async (): Promise<PortfolioContent> => {
    try {
      return await getPortfolioContent();
    } catch (error) {
      console.error("[cms] Falling back to static bootstrap content:", error);
      return structuredClone(defaultPortfolioContent);
    }
  },
);

export async function replaceContent<K extends ContentKey>(
  key: K,
  data: PortfolioContent[K],
): Promise<PortfolioContent[K]> {
  await ensureDatabaseIndexes();
  const db = await getDatabase();
  const now = new Date();
  await db.collection("content").updateOne(
    { key },
    {
      $set: {
        key, data, updatedAt: now,
        ...(key === "projects" && { projectSeedVersion: 2 }),
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  return data;
}

export async function addContentItem(
  key: CollectionContentKey,
  item: Record<string, unknown>,
) {
  const content = await getPortfolioContent();
  const list = content[key] as Array<Record<string, unknown>>;
  const created = { ...item, id: randomUUID(), order: list.length };
  await replaceContent(key, [...list, created] as PortfolioContent[typeof key]);
  return created;
}

export async function updateContentItem(
  key: CollectionContentKey,
  id: string,
  item: Record<string, unknown>,
) {
  const content = await getPortfolioContent();
  const list = content[key] as Array<Record<string, unknown>>;
  const index = list.findIndex((entry) => entry.id === id);
  if (index < 0) return null;

  const nextOrder =
    typeof item.order === "number" && Number.isInteger(item.order) && item.order >= 0
      ? item.order
      : list[index].order;

  list[index] = { ...list[index], ...item, id, order: nextOrder };
  await replaceContent(key, list as PortfolioContent[typeof key]);
  return list[index];
}

export async function deleteContentItem(
  key: CollectionContentKey,
  id: string,
) {
  const content = await getPortfolioContent();
  const current = content[key] as Array<Record<string, unknown>>;
  const remaining = current
    .filter((entry) => entry.id !== id)
    .map((entry, order) => ({ ...entry, order }));

  if (remaining.length === current.length) {
    return null;
  }

  await replaceContent(key, remaining as PortfolioContent[typeof key]);
  return remaining;
}
