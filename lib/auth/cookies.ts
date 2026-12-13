import type { NextResponse } from "next/server";

import {
  ACCESS_TOKEN_TTL_SECONDS,
  AUTH_COOKIES,
  createTokenPair,
} from "@/lib/auth/tokens";

const isProduction = process.env.NODE_ENV === "production";

export async function setAdminSessionCookies(
  response: NextResponse,
  username: string,
  remember: boolean,
  sid?: string,
) {
  const pair = await createTokenPair(username, remember, sid);
  const { accessToken, refreshToken, refreshTokenMaxAge } = pair;

  response.cookies.set(AUTH_COOKIES.access, accessToken, {
    httpOnly: true,
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
    path: "/",
    sameSite: "lax",
    secure: isProduction,
  });

  response.cookies.set(AUTH_COOKIES.refresh, refreshToken, {
    httpOnly: true,
    ...(remember ? { maxAge: refreshTokenMaxAge } : {}),
    path: "/",
    sameSite: "lax",
    secure: isProduction,
  });

  return pair;
}

export function clearAdminSessionCookies(response: NextResponse) {
  for (const name of Object.values(AUTH_COOKIES)) {
    response.cookies.set(name, "", {
      httpOnly: true,
      maxAge: 0,
      path: "/",
      sameSite: "lax",
      secure: isProduction,
    });
  }
}
