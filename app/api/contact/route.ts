import { NextResponse } from "next/server";

import { isRateLimited, recordRateLimitHit } from "@/lib/auth/rate-limit";
import { createContactMessage } from "@/lib/contact/repository";
import { parseContactSubmission } from "@/lib/contact/validate";
import { isDatabaseConfigured } from "@/lib/db/mongodb";
import { parseJsonBody } from "@/lib/http/api";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await parseJsonBody<unknown>(request);
  const parsed = parseContactSubmission(body);

  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // Silently accept honeypot-filled spam without persisting.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const rateIdentifier = parsed.data.email;
  if (await isRateLimited("contact", rateIdentifier, { maxAttempts: 5 })) {
    return NextResponse.json(
      {
        error:
          "Too many messages sent recently. Please wait 15 minutes or email directly.",
      },
      { status: 429 },
    );
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Direct inbox storage is not enabled in this environment. Please use the email link directly.",
      },
      { status: 503 },
    );
  }

  try {
    await recordRateLimitHit("contact", rateIdentifier);
    const saved = await createContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (error) {
    console.error("[contact] Failed to persist message:", error);
    return NextResponse.json(
      {
        error:
          "Message could not be delivered right now. Please email directly.",
      },
      { status: 503 },
    );
  }
}
