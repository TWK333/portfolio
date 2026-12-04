const SOURCE_HOSTS: Array<[RegExp, string]> = [
  [/linkedin(?:\.com)?/i, "LinkedIn"],
  [/github(?:\.com)?/i, "GitHub"],
  [/google\./i, "Google"],
  [/facebook(?:\.com)?|fb\.com/i, "Facebook"],
  [/instagram(?:\.com)?/i, "Instagram"],
  [/(^|\.)x\.com|twitter\.com/i, "X / Twitter"],
];

export function normalizeReferrer(value?: string) {
  if (!value) return "";
  try {
    return new URL(value).hostname.toLowerCase().slice(0, 255);
  } catch {
    return "";
  }
}

export function detectSource(utmSource?: string, referrer?: string) {
  const raw = utmSource?.trim().toLowerCase().slice(0, 80);
  if (raw) {
    const match = SOURCE_HOSTS.find(([pattern]) => pattern.test(raw));
    return match?.[1] ?? raw.replace(/(^\w|[-_ ]\w)/g, (value) => value.replace(/[-_ ]/, " ").toUpperCase());
  }

  if (!referrer) return "Direct";
  const match = SOURCE_HOSTS.find(([pattern]) => pattern.test(referrer));
  return match?.[1] ?? "Referral";
}

export function identifyBrowser(userAgent: string) {
  if (/Edg\//.test(userAgent)) return "Edge";
  if (/OPR\//.test(userAgent)) return "Opera";
  if (/Chrome\//.test(userAgent)) return "Chrome";
  if (/Safari\//.test(userAgent) && !/Chrome\//.test(userAgent)) return "Safari";
  if (/Firefox\//.test(userAgent)) return "Firefox";
  return "Other";
}

export function identifyDevice(userAgent: string) {
  if (/iPad|Tablet|PlayBook/i.test(userAgent)) return "Tablet";
  if (/Mobile|Android|iPhone/i.test(userAgent)) return "Mobile";
  return "Desktop";
}
