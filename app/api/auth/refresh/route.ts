import { NextRequest, NextResponse } from "next/server";

import {
  clearAdminSessionCookies,
  setAdminSessionCookies,
} from "@/lib/auth/cookies";
import {
  isRefreshSessionActive,
  registerRefreshSession,
  revokeRefreshSession,
} from "@/lib/auth/session-store";
import { AUTH_COOKIES, verifyToken } from "@/lib/auth/tokens";
import { isSafeRedirectPath } from "@/lib/validation/shared";

export const runtime = "nodejs";

async function rotateSession(
  request: NextRequest,
  response: NextResponse,
): Promise<boolean> {
  const token = request.cookies.get(AUTH_COOKIES.refresh)?.value;
  const session = await verifyToken(token, "refresh");

  if (!session) {
    return false;
  }

  const active = await isRefreshSessionActive(session);
  if (!active) {
    // A valid signature with a rotated or revoked JTI indicates replay: revoke the family.
    await revokeRefreshSession(session.sid).catch(() => undefined);
    return false;
  }

  const pair = await setAdminSessionCookies(
    response,
    session.sub,
    session.persistent === true,
    session.sid,
  );
  await registerRefreshSession(
    pair.sid,
    pair.refreshJti,
    session.sub,
    pair.refreshExpiresAt,
  );
  return true;
}

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ ok: true });

  try {
    if (await rotateSession(request, response)) {
      return response;
    }
  } catch (error) {
    console.error("[auth] Failed to rotate session:", error);
    return NextResponse.json(
      { error: "Unable to verify session." },
      { status: 503 },
    );
  }

  const expired = NextResponse.json(
    { error: "Session expired." },
    { status: 401 },
  );
  clearAdminSessionCookies(expired);
  return expired;
}

export async function GET(request: NextRequest) {
  const nextPath = isSafeRedirectPath(
    request.nextUrl.searchParams.get("next"),
    "/admin",
  );
  const response = NextResponse.redirect(new URL(nextPath, request.url));

  try {
    if (await rotateSession(request, response)) {
      return response;
    }
  } catch (error) {
    console.error("[auth] Failed to rotate session on navigation:", error);
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", nextPath);
  const loginResponse = NextResponse.redirect(loginUrl);
  clearAdminSessionCookies(loginResponse);
  return loginResponse;
}
