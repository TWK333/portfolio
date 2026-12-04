import "server-only";

import type { AdminSession } from "@/lib/auth/tokens";
import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";

export async function registerRefreshSession(
  sid: string,
  jti: string,
  username: string,
  expiresAt: Date,
): Promise<void> {
  if (!isDatabaseConfigured()) return;

  await ensureDatabaseIndexes();
  const db = await getDatabase();
  const now = new Date();
  await db.collection("auth_sessions").updateOne(
    { sid },
    {
      $set: { sid, jti, username, expiresAt, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
}

export async function isRefreshSessionActive(
  session: AdminSession,
): Promise<boolean> {
  if (!isDatabaseConfigured()) return true;

  const db = await getDatabase();
  const record = await db.collection("auth_sessions").findOne({
    sid: session.sid,
    jti: session.jti,
    expiresAt: { $gt: new Date() },
  });
  return Boolean(record);
}

export async function revokeRefreshSession(sid: string): Promise<void> {
  if (!isDatabaseConfigured()) return;

  const db = await getDatabase();
  await db.collection("auth_sessions").deleteOne({ sid });
}
