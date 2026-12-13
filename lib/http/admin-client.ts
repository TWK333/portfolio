"use client";

let refreshInFlight: Promise<boolean> | null = null;

async function refreshAdminSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch("/api/auth/refresh", { method: "POST" })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/**
 * Wrapper around fetch for authenticated Admin API calls.
 * Transparently rotates an expired 15-minute access token once via
 * POST /api/auth/refresh before retrying the request.
 */
export async function adminFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const response = await fetch(input, init);
  if (response.status !== 401) {
    return response;
  }

  const refreshed = await refreshAdminSession();
  if (!refreshed) {
    return response;
  }

  return fetch(input, init);
}

export async function readApiError(
  response: Response,
  fallback: string,
): Promise<string> {
  const data = (await response.json().catch(() => null)) as {
    error?: unknown;
  } | null;
  if (typeof data?.error === "string" && data.error.trim().length > 0) {
    return data.error;
  }
  return fallback;
}
