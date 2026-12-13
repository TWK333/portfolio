import "server-only";

import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";

type Attempt = { count: number; resetAt: number };

const memoryAttempts = new Map<string, Attempt>();
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_IDENTIFIERS = 5000;

function pruneMemory(now: number) {
  if (memoryAttempts.size < MAX_TRACKED_IDENTIFIERS) return;

  for (const [key, entry] of memoryAttempts) {
    if (entry.resetAt <= now) {
      memoryAttempts.delete(key);
    }
  }

  while (memoryAttempts.size >= MAX_TRACKED_IDENTIFIERS) {
    const oldestKey = memoryAttempts.keys().next().value;
    if (oldestKey === undefined) break;
    memoryAttempts.delete(oldestKey);
  }
}

function isMemoryLimited(key: string, maxAttempts: number): boolean {
  const attempt = memoryAttempts.get(key);
  const now = Date.now();
  if (!attempt || attempt.resetAt <= now) {
    memoryAttempts.delete(key);
    return false;
  }
  return attempt.count >= maxAttempts;
}

function recordMemoryHit(key: string, windowMs: number): void {
  const now = Date.now();
  const attempt = memoryAttempts.get(key);
  if (!attempt || attempt.resetAt <= now) {
    pruneMemory(now);
    memoryAttempts.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  attempt.count += 1;
}

export async function isRateLimited(
  bucket: string,
  identifier: string,
  options: { maxAttempts?: number } = {},
): Promise<boolean> {
  const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
  const key = `${bucket}:${identifier.toLowerCase()}`;

  if (isDatabaseConfigured()) {
    try {
      const db = await getDatabase();
      const doc = await db.collection<{ count: number; expiresAt: Date }>(
        "rate_limits",
      ).findOne({ key, expiresAt: { $gt: new Date() } });
      if (doc) return doc.count >= maxAttempts;
      return false;
    } catch {
      // Fall back to in-memory limiter if MongoDB is temporarily unreachable.
    }
  }

  return isMemoryLimited(key, maxAttempts);
}

export async function recordRateLimitHit(
  bucket: string,
  identifier: string,
  options: { windowMs?: number } = {},
): Promise<void> {
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const key = `${bucket}:${identifier.toLowerCase()}`;

  if (isDatabaseConfigured()) {
    try {
      await ensureDatabaseIndexes();
      const db = await getDatabase();
      const now = new Date();
      const expiresAt = new Date(now.getTime() + windowMs);
      const collection = db.collection("rate_limits");
      const existing = await collection.findOne({ key });

      if (!existing || existing.expiresAt <= now) {
        await collection.updateOne(
          { key },
          { $set: { key, count: 1, expiresAt, updatedAt: now } },
          { upsert: true },
        );
      } else {
        await collection.updateOne(
          { key },
          { $inc: { count: 1 }, $set: { updatedAt: now } },
        );
      }
      return;
    } catch {
      // Fall back to in-memory limiter if MongoDB is temporarily unreachable.
    }
  }

  recordMemoryHit(key, windowMs);
}

export async function clearRateLimit(
  bucket: string,
  identifier: string,
): Promise<void> {
  const key = `${bucket}:${identifier.toLowerCase()}`;
  memoryAttempts.delete(key);

  if (isDatabaseConfigured()) {
    try {
      const db = await getDatabase();
      await db.collection("rate_limits").deleteOne({ key });
    } catch {
      // Best-effort cleanup.
    }
  }
}

export function isLoginRateLimited(identifier: string): Promise<boolean> {
  return isRateLimited("login", identifier);
}

export function recordFailedLogin(identifier: string): Promise<void> {
  return recordRateLimitHit("login", identifier);
}

export function clearFailedLogins(identifier: string): Promise<void> {
  return clearRateLimit("login", identifier);
}
