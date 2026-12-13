export function getSiteOrigin(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (url) return new URL(url).origin;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (host) return new URL("https://" + host).origin;
  return process.env.NODE_ENV === "production"
    ? undefined
    : "http://localhost:3000";
}
