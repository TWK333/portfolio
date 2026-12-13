import { NextResponse } from "next/server";

import { listContactMessages } from "@/lib/contact/repository";
import { requireAdminSession } from "@/lib/http/api";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  try {
    return NextResponse.json(await listContactMessages());
  } catch (error) {
    console.error("[messages] Failed to list contact messages:", error);
    return NextResponse.json(
      { error: "Unable to load messages right now." },
      { status: 503 },
    );
  }
}
