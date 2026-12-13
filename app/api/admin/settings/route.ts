import { missingBrandImages } from "@/lib/media/references";
import { brandFields } from "@/lib/media/branding";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  parseJsonBody,
  requireAdminSession,
  requireDatabase,
} from "@/lib/http/api";
import {
  getSiteSettings,
  saveSiteSettings,
  usesLocalSettings,
} from "@/lib/settings/repository";
import { parseSettings } from "@/lib/settings/validate";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  try {
    return NextResponse.json(await getSiteSettings());
  } catch (error) {
    console.error("[settings] Failed to load settings:", error);
    return NextResponse.json(
      { error: "Unable to load settings." },
      { status: 503 },
    );
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError && !usesLocalSettings()) return dbError;

  const body = await parseJsonBody<{ data?: unknown }>(request);
  const parsed = parseSettings(body?.data);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const missing = usesLocalSettings()
      ? brandFields.filter((key) => parsed.data[key])
      : await missingBrandImages(parsed.data);
    if (missing.length)
      return NextResponse.json(
        {
          error:
            "Choose an existing image in Media or restore the default for " +
            missing.join(", ") +
            ".",
        },
        { status: 400 },
      );
    const saved = await saveSiteSettings(parsed.data);
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    return NextResponse.json(saved);
  } catch (error) {
    console.error("[settings] Failed to save settings:", error);
    return NextResponse.json(
      { error: "Unable to save settings right now." },
      { status: 503 },
    );
  }
}
