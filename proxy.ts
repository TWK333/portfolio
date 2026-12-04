import { NextResponse, type NextRequest } from "next/server";

import { AUTH_COOKIES, verifyToken } from "@/lib/auth/tokens";
import { isSafeRedirectPath } from "@/lib/validation/shared";

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(AUTH_COOKIES.access)?.value;
  const accessSession = await verifyToken(accessToken, "access");

  if (accessSession) {
    return NextResponse.next();
  }

  const nextPath = isSafeRedirectPath(`${pathname}${search}`, "/admin");

  if (request.cookies.has(AUTH_COOKIES.refresh)) {
    const refreshUrl = new URL("/api/auth/refresh", request.url);
    refreshUrl.searchParams.set("next", nextPath);
    return NextResponse.redirect(refreshUrl);
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", nextPath);
  const response = NextResponse.redirect(loginUrl);

  if (accessToken) {
    response.cookies.delete(AUTH_COOKIES.access);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
