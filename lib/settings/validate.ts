import { brandImagePath } from "@/lib/media/branding";
import { z } from "zod";

import {
  DEFAULT_DESIGN,
  PORTFOLIO_DESIGN_VERSIONS,
  type SiteSettings,
} from "@/lib/settings/types";
import {
  formatZodError,
  hexColorSchema,
  isSafeMapKey,
  safeTextSchema,
  safeUrlSchema,
} from "@/lib/validation/shared";

const metaTagsSchema = z
  .record(z.string(), safeTextSchema(300))
  .refine(
    (record) => Object.keys(record).length <= 30,
    "At most 30 custom meta tags are allowed.",
  )
  .refine(
    (record) => Object.keys(record).every((key) => isSafeMapKey(key, 80)),
    "Custom meta tag keys must be 1–80 safe characters without dots or $ prefixes.",
  );

const brandAsset = z
  .union([z.literal(""), z.string().regex(brandImagePath)])
  .default("");
export const siteSettingsSchema = z.strictObject({
  logoUrl: brandAsset,
  faviconUrl: brandAsset,
  skyBackgroundUrl: brandAsset,
  designVersion: z.enum(PORTFOLIO_DESIGN_VERSIONS).default(DEFAULT_DESIGN),
  seoTitle: safeTextSchema(120),
  seoDescription: safeTextSchema(320),
  keywords: z.array(safeTextSchema(60)).max(30),
  social: z.strictObject({
    github: safeUrlSchema(),
    linkedin: safeUrlSchema(),
    x: safeUrlSchema(),
    instagram: safeUrlSchema(),
  }),
  resumeUrl: safeUrlSchema({ allowRelative: true }),
  metaTags: metaTagsSchema,
  themeAccent: hexColorSchema(false),
});

export function parseSettings(
  value: unknown,
): { ok: true; data: SiteSettings } | { ok: false; error: string } {
  const result = siteSettingsSchema.safeParse(value);
  if (!result.success) {
    return {
      ok: false,
      error: formatZodError(
        result.error,
        "Review the settings fields, URLs, and custom meta tags.",
      ),
    };
  }
  return { ok: true, data: result.data };
}

export function validateSettings(value: unknown): value is SiteSettings {
  return siteSettingsSchema.safeParse(value).success;
}
