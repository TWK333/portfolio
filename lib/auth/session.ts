import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";

import {
  AUTH_COOKIES,
  type AdminSession,
  verifyToken,
} from "@/lib/auth/tokens";

export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(AUTH_COOKIES.access)?.value, "access");
});
