import { NextResponse } from "next/server";

import { setAdminSessionCookies } from "@/lib/auth/cookies";
import { timingSafeCompare, verifyAdminPassword } from "@/lib/auth/password";
import {
  clearFailedLogins,
  isLoginRateLimited,
  recordFailedLogin,
} from "@/lib/auth/rate-limit";
import { registerRefreshSession } from "@/lib/auth/session-store";
import { isAuthSecretConfigured } from "@/lib/auth/tokens";
import { parseJsonBody } from "@/lib/http/api";

export const runtime = "nodejs";

type LoginRequest = {
  password?: unknown;
  remember?: unknown;
  username?: unknown;
};

function getClientIdentifier(username: string): string {
  return username.toLowerCase();
}

export async function POST(request: Request) {
  const body = await parseJsonBody<LoginRequest>(request);
  if (!body) {
    return NextResponse.json(
      { error: "Enter a username and password." },
      { status: 400 },
    );
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const remember = body.remember === true;

  if (!username || !password || username.length > 100 || password.length > 1024) {
    return NextResponse.json(
      { error: "Enter a username and password." },
      { status: 400 },
    );
  }

  const identifier = getClientIdentifier(username);

  if (await isLoginRateLimited(identifier)) {
    return NextResponse.json(
      { error: "Too many attempts. Try again in 15 minutes." },
      { status: 429 },
    );
  }

  const configuredUsername = process.env.ADMIN_USERNAME;
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;

  if (!configuredUsername || !configuredHash || !isAuthSecretConfigured()) {
    return NextResponse.json(
      { error: "Admin authentication is not configured." },
      { status: 503 },
    );
  }

  const usernameMatches = timingSafeCompare(username, configuredUsername);
  const passwordMatches = await verifyAdminPassword(password, configuredHash);

  if (!usernameMatches || !passwordMatches) {
    await recordFailedLogin(identifier);
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 },
    );
  }

  await clearFailedLogins(identifier);

  try {
    const response = NextResponse.json({ ok: true });
    const pair = await setAdminSessionCookies(
      response,
      configuredUsername,
      remember,
    );
    await registerRefreshSession(
      pair.sid,
      pair.refreshJti,
      configuredUsername,
      pair.refreshExpiresAt,
    );
    return response;
  } catch (error) {
    console.error("[auth] Failed to create admin session:", error);
    return NextResponse.json(
      { error: "Unable to create session. Check database connectivity." },
      { status: 503 },
    );
  }
}
