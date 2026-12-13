import "server-only";

import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/auth/session";
import type { AdminSession } from "@/lib/auth/tokens";
import { isDatabaseConfigured } from "@/lib/db/mongodb";

export async function requireAdminSession(): Promise<
  { session: AdminSession; response?: never } | { session?: never; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { session };
}

export function requireDatabase(): NextResponse | null {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured. Set MONGODB_URI to enable persistence." },
      { status: 503 },
    );
  }
  return null;
}

export async function parseJsonBody<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
