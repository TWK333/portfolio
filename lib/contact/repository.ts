import "server-only";

import { ObjectId } from "mongodb";

import type {
  ContactMessage,
  ContactSubmissionInput,
  MessagesInboxData,
} from "@/lib/contact/types";
import {
  ensureDatabaseIndexes,
  getDatabase,
  isDatabaseConfigured,
} from "@/lib/db/mongodb";

type ContactMessageDoc = {
  _id: ObjectId;
  name: string;
  email: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: Date;
};

function toContactMessage(doc: ContactMessageDoc): ContactMessage {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    read: Boolean(doc.read),
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function createContactMessage(
  input: Omit<ContactSubmissionInput, "website">,
): Promise<ContactMessage> {
  await ensureDatabaseIndexes();
  const db = await getDatabase();
  const now = new Date();
  const doc = {
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
    read: false,
    createdAt: now,
  };
  const result = await db.collection("contact_messages").insertOne(doc);
  return toContactMessage({ _id: result.insertedId, ...doc });
}

export async function listContactMessages(
  limit = 100,
): Promise<MessagesInboxData> {
  if (!isDatabaseConfigured()) {
    return { configured: false, unreadCount: 0, messages: [] };
  }

  const db = await getDatabase();
  const collection = db.collection<ContactMessageDoc>("contact_messages");
  const [docs, unreadCount] = await Promise.all([
    collection.find({}).sort({ createdAt: -1 }).limit(limit).toArray(),
    collection.countDocuments({ read: false }),
  ]);

  return {
    configured: true,
    unreadCount,
    messages: docs.map(toContactMessage),
  };
}

export async function getUnreadMessageCount(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  try {
    const db = await getDatabase();
    return await db.collection("contact_messages").countDocuments({ read: false });
  } catch {
    return 0;
  }
}

export async function setContactMessageRead(
  id: string,
  read: boolean,
): Promise<ContactMessage | null> {
  if (!ObjectId.isValid(id)) return null;

  const db = await getDatabase();
  const result = await db
    .collection<ContactMessageDoc>("contact_messages")
    .findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { read } },
      { returnDocument: "after" },
    );

  return result ? toContactMessage(result) : null;
}

export async function deleteContactMessage(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;

  const db = await getDatabase();
  const result = await db
    .collection("contact_messages")
    .deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount > 0;
}
