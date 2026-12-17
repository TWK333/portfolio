import { z } from "zod";

import {
  CONTENT_KEYS,
  type CollectionContentKey,
  type ContentKey,
  type SingletonContentKey,
} from "@/lib/cms/types";
import {
  formatZodError,
  hexColorSchema,
  safeCssColorSchema,
  safeEmailSchema,
  safeTextSchema,
  safeUrlSchema,
} from "@/lib/validation/shared";

const optionalId = safeTextSchema(80).optional();
const optionalOrder = z.number().int().min(0).optional();

const heroSchema = z.strictObject({
  name: safeTextSchema(120),
  title: safeTextSchema(160),
  subtitle: safeTextSchema(5000),
  company: safeTextSchema(160),
  currentRole: safeTextSchema(160),
  avatarUrl: safeUrlSchema({ allowRelative: true }),
  resumeUrl: safeUrlSchema({ allowRelative: true }),
  primaryCta: safeTextSchema(80),
  secondaryCta: safeTextSchema(80),
  proofPoints: z
    .array(
      z.strictObject({
        value: safeTextSchema(80),
        label: safeTextSchema(240),
      }),
    )
    .max(8, "At most 8 proof points are allowed."),
});

const aboutSchema = z.strictObject({
  title: safeTextSchema(180),
  body: safeTextSchema(6000),
});

const contactSchema = z.strictObject({
  heading: safeTextSchema(180),
  intro: safeTextSchema(3000),
  email: safeEmailSchema(true),
  github: safeUrlSchema(),
  linkedin: safeUrlSchema(),
});

const experienceItemSchema = z.strictObject({
  id: optionalId,
  order: optionalOrder,
  type: safeTextSchema(80),
  period: safeTextSchema(100),
  title: safeTextSchema(160),
  organization: safeTextSchema(160),
  description: safeTextSchema(5000),
  highlights: z.array(safeTextSchema(500)).max(30),
  glow: safeCssColorSchema,
});

const projectItemSchema = z.strictObject({
  id: optionalId,
  order: optionalOrder,
  title: safeTextSchema(180),
  label: safeTextSchema(60),
  description: safeTextSchema(5000),
  details: z.array(z.strictObject({
    heading: safeTextSchema(180, 1),
    body: safeTextSchema(5000, 1),
  })).max(12).optional(),
  techStack: z.array(safeTextSchema(500)).max(30),
  githubUrl: safeUrlSchema(),
  liveUrl: safeUrlSchema(),
  images: z.array(safeUrlSchema({ allowRelative: true })).max(12),
  featured: z.boolean(),
  coverA: safeCssColorSchema,
  coverB: safeCssColorSchema,
});

const skillGroupItemSchema = z.strictObject({
  id: optionalId,
  order: optionalOrder,
  category: safeTextSchema(100),
  subtitle: safeTextSchema(160),
  note: safeTextSchema(5000),
  items: z
    .array(
      z.strictObject({
        name: safeTextSchema(100),
        color: hexColorSchema(true),
      }),
    )
    .max(80),
});

const educationItemSchema = z.strictObject({
  id: optionalId,
  order: optionalOrder,
  period: safeTextSchema(100),
  title: safeTextSchema(180),
  organization: safeTextSchema(180),
  description: safeTextSchema(5000),
});

const certificationItemSchema = z.strictObject({
  id: optionalId,
  order: optionalOrder,
  title: safeTextSchema(220),
  meta: safeTextSchema(160),
  url: safeUrlSchema(),
});

export const cmsSchemas = {
  hero: heroSchema,
  about: aboutSchema,
  contact: contactSchema,
  experience: experienceItemSchema,
  projects: projectItemSchema,
  skills: skillGroupItemSchema,
  education: educationItemSchema,
  certifications: certificationItemSchema,
} as const;

export function isContentKey(value: string): value is ContentKey {
  return CONTENT_KEYS.includes(value as ContentKey);
}

export function isSingletonKey(value: ContentKey): value is SingletonContentKey {
  return value === "hero" || value === "about" || value === "contact";
}

export function parseContentValue(
  key: ContentKey,
  value: unknown,
): { ok: true; data: unknown } | { ok: false; error: string } {
  const result = cmsSchemas[key].safeParse(value);
  if (!result.success) {
    return {
      ok: false,
      error: formatZodError(result.error, "Invalid content payload."),
    };
  }
  return { ok: true, data: result.data };
}

export function parseContentList(
  key: CollectionContentKey,
  value: unknown,
): { ok: true; data: unknown[] } | { ok: false; error: string } {
  const listSchema = z.array(cmsSchemas[key]).max(200);
  const result = listSchema.safeParse(value);
  if (!result.success) {
    return {
      ok: false,
      error: formatZodError(result.error, "Invalid content list payload."),
    };
  }
  return { ok: true, data: result.data };
}

export function validateContentValue(key: ContentKey, value: unknown): boolean {
  return parseContentValue(key, value).ok;
}

export function validateContentList(
  key: CollectionContentKey,
  value: unknown,
): boolean {
  return parseContentList(key, value).ok;
}
