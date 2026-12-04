import { z } from "zod";

import {
  ANALYTICS_EVENT_TYPES,
  type AnalyticsEventInput,
} from "@/lib/analytics/types";

const ID_PATTERN = /^[a-zA-Z0-9-]{16,64}$/;
const SECTION_PATTERN = /^[a-zA-Z0-9 _-]{1,80}$/;
const FORBIDDEN_SECTION_NAMES = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);
const MAX_BATCH_SIZE = 30;
const MAX_DURATION_MS = 86_400_000;

const analyticsEventSchema = z.strictObject({
  type: z.enum(ANALYTICS_EVENT_TYPES),
  sessionId: z.string().regex(ID_PATTERN),
  visitorId: z.string().regex(ID_PATTERN),
  timestamp: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
  path: z.string().min(1).max(300).startsWith("/"),
  section: z
    .string()
    .regex(SECTION_PATTERN)
    .refine((value) => !FORBIDDEN_SECTION_NAMES.has(value))
    .optional(),
  target: z.string().max(160).optional(),
  durationMs: z.number().finite().min(0).max(MAX_DURATION_MS).optional(),
  scrollDepth: z.number().finite().min(0).max(100).optional(),
  completed: z.boolean().optional(),
  referrer: z.string().max(1000).optional(),
  utmSource: z.string().max(80).optional(),
});

const analyticsBatchSchema = z
  .array(analyticsEventSchema)
  .min(1)
  .max(MAX_BATCH_SIZE);

export function validateAnalyticsEvents(
  value: unknown,
): AnalyticsEventInput[] | null {
  const result = analyticsBatchSchema.safeParse(value);
  return result.success ? (result.data as AnalyticsEventInput[]) : null;
}
