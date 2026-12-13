import "server-only";

import { MongoClient, type Db } from "mongodb";

declare global {
  var portfolioMongoClient: Promise<MongoClient> | undefined;
  var portfolioMongoUri: string | undefined;
  var portfolioMongoIndexes: Promise<void> | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}

export async function getDatabase(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (global.portfolioMongoClient && global.portfolioMongoUri !== uri) {
    const previousClient = global.portfolioMongoClient;
    global.portfolioMongoClient = undefined;
    global.portfolioMongoIndexes = undefined;
    void previousClient.then((client) => client.close()).catch(() => undefined);
  }

  if (!global.portfolioMongoClient) {
    global.portfolioMongoUri = uri;
    const pending = new MongoClient(uri, {
      appName: "portfolio-cms",
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    }).connect();

    global.portfolioMongoClient = pending.catch((error) => {
      if (global.portfolioMongoClient === pending) {
        global.portfolioMongoClient = undefined;
        global.portfolioMongoUri = undefined;
        global.portfolioMongoIndexes = undefined;
      }
      throw error;
    });
  }

  const client = await global.portfolioMongoClient;
  return client.db(process.env.MONGODB_DB || "portfolio");
}

export async function ensureDatabaseIndexes(): Promise<void> {
  if (global.portfolioMongoIndexes) {
    return global.portfolioMongoIndexes;
  }

  const pending = (async () => {
    const db = await getDatabase();
    await Promise.all([
      db.collection("analytics_events").createIndex({ sessionId: 1, timestamp: 1 }),
      db.collection("analytics_events").createIndex({ timestamp: -1 }),
      db.collection("analytics_sessions").createIndex({ sessionId: 1 }, { unique: true }),
      db.collection("analytics_sessions").createIndex({ startedAt: -1 }),
      db.collection("analytics_sessions").createIndex({ visitorId: 1, startedAt: -1 }),
      db.collection("auth_sessions").createIndex({ sid: 1 }, { unique: true }),
      db
        .collection("auth_sessions")
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("contact_messages").createIndex({ createdAt: -1 }),
      db.collection("contact_messages").createIndex({ read: 1, createdAt: -1 }),
      db.collection("content").createIndex({ key: 1 }, { unique: true }),
      db.collection("rate_limits").createIndex({ key: 1 }, { unique: true }),
      db
        .collection("rate_limits")
        .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("settings").createIndex({ key: 1 }, { unique: true }),
    ]);
  })().catch((error) => {
    if (global.portfolioMongoIndexes === pending) {
      global.portfolioMongoIndexes = undefined;
    }
    throw error;
  });

  global.portfolioMongoIndexes = pending;
  return pending;
}
