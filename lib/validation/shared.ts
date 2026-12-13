import { z } from "zod";

const HEX_SHORT_OR_LONG = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const HEX_LONG = /^#[0-9a-fA-F]{6}$/;
const CSS_COLOR_FUNCTION = /^(?:rgba?|hsla?)\(\s*[\d.%+\-/\s,]+\s*\)$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const SCRIPT_TAG_PATTERN = /[<>]\/?script/i;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export type JsonRecord = Record<string, unknown>;

export function isPlainRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isSafeText(value: unknown, maxLength = 5000): value is string {
  return (
    typeof value === "string" &&
    value.length <= maxLength &&
    !SCRIPT_TAG_PATTERN.test(value)
  );
}

export function isSafeUrl(
  value: unknown,
  options: { allowRelative?: boolean; allowEmpty?: boolean; maxLength?: number } = {},
): value is string {
  const { allowRelative = false, allowEmpty = true, maxLength = 500 } = options;

  if (value === "") return allowEmpty;
  if (!isSafeText(value, maxLength) || CONTROL_CHARS.test(value)) return false;

  if (allowRelative && value.startsWith("/")) {
    if (value.startsWith("//") || value.includes("\\")) return false;
    try {
      const parsed = new URL(value, "https://example.invalid");
      return parsed.origin === "https://example.invalid";
    } catch {
      return false;
    }
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/admin",
): string {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    CONTROL_CHARS.test(value)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(value, "https://example.invalid");
    if (parsed.origin !== "https://example.invalid") return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function isHexColor(value: unknown, allowShort = true): value is string {
  if (typeof value !== "string") return false;
  return (allowShort ? HEX_SHORT_OR_LONG : HEX_LONG).test(value);
}

export function isSafeCssColor(value: unknown): value is string {
  if (value === "") return true;
  if (typeof value !== "string" || value.length > 100) return false;
  return HEX_SHORT_OR_LONG.test(value) || CSS_COLOR_FUNCTION.test(value);
}

export function isSafeEmail(value: unknown, allowEmpty = true): value is string {
  if (value === "") return allowEmpty;
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    !CONTROL_CHARS.test(value) &&
    EMAIL_PATTERN.test(value)
  );
}

export function isSafeMapKey(key: string, maxLength = 80): boolean {
  return (
    key.length > 0 &&
    key.length <= maxLength &&
    !FORBIDDEN_KEYS.has(key) &&
    !key.startsWith("$") &&
    !key.includes(".") &&
    !CONTROL_CHARS.test(key)
  );
}

export function safeTextSchema(maxLength = 5000, minLength = 0) {
  let schema = z.string().max(maxLength, `Must be at most ${maxLength} characters.`);
  if (minLength > 0) {
    schema = schema.min(minLength, `Must be at least ${minLength} characters.`);
  }
  return schema.refine(
    (value) => !SCRIPT_TAG_PATTERN.test(value),
    "Script markup is not allowed.",
  );
}

export function safeUrlSchema(
  options: { allowRelative?: boolean; allowEmpty?: boolean; maxLength?: number } = {},
) {
  return z
    .string()
    .refine(
      (value) => isSafeUrl(value, options),
      options.allowRelative
        ? "Enter a valid http(s) URL or root-relative /path."
        : "Enter a valid http(s) URL.",
    );
}

export function hexColorSchema(allowShort = true) {
  return z
    .string()
    .refine(
      (value) => isHexColor(value, allowShort),
      allowShort
        ? "Enter a valid hex colour (#RGB or #RRGGBB)."
        : "Enter a valid 6-digit hex colour (#RRGGBB).",
    );
}

export const safeCssColorSchema = z
  .string()
  .refine(
    (value) => isSafeCssColor(value),
    "Enter a valid hex, rgb(), rgba(), hsl(), or hsla() colour.",
  );

export function safeEmailSchema(allowEmpty = true) {
  return z
    .string()
    .refine((value) => isSafeEmail(value, allowEmpty), "Enter a valid email address.");
}

export function formatZodError(error: z.ZodError, fallback = "Invalid payload."): string {
  const issue = error.issues[0];
  if (!issue) return fallback;
  const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}
