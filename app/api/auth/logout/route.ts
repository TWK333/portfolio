import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { clearAdminSessionCookies } from "@/lib/auth/cookies";
import { revokeRefreshSession } from "@/lib/auth/session-store";
import { AUTH_COOKIES, verifyToken } from "@/lib/auth/tokens";

export const runtime = "nodejs";

export async function POST() {
  const cookieStore = await cookies();
  const refreshSession = await verifyToken(
    cookieStore.get(AUTH_COOKIES.refresh)?.value,
    "refresh",
  );
  const session =
    refreshSession ??
    (await verifyToken(cookieStore.get(AUTH_COOKIES.access)?.value, "access"));

  if (session) {
    try {
      await revokeRefreshSession(session.sid);
    } catch (error) {
      console.error("[auth] Failed to revoke refresh session on logout:", error);
    }
  }

  const response = NextResponse.json({ ok: true });
  clearAdminSessionCookies(response);
  return response;
}
