import { z } from "zod";

import type { ContactSubmissionInput } from "@/lib/contact/types";
import {
  formatZodError,
  safeEmailSchema,
  safeTextSchema,
} from "@/lib/validation/shared";

export const contactSubmissionSchema = z.strictObject({
  name: safeTextSchema(100, 2).transform((value) => value.trim()),
  email: safeEmailSchema(false).transform((value) => value.trim().toLowerCase()),
  subject: safeTextSchema(160, 2).transform((value) => value.trim()),
  message: safeTextSchema(3000, 10).transform((value) => value.trim()),
  website: z.string().max(200).optional(),
});

export function parseContactSubmission(
  value: unknown,
): { ok: true; data: ContactSubmissionInput } | { ok: false; error: string } {
  const result = contactSubmissionSchema.safeParse(value);
  if (!result.success) {
    return {
      ok: false,
      error: formatZodError(
        result.error,
        "Please complete all fields with valid details.",
      ),
    };
  }
  return { ok: true, data: result.data };
}
