import { NextResponse } from "next/server";

import { getPortfolioContent } from "@/lib/cms/repository";
import { requireAdminSession } from "@/lib/http/api";

export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  try {
    return NextResponse.json(await getPortfolioContent());
  } catch (error) {
    console.error("[cms] Failed to fetch portfolio content:", error);
    return NextResponse.json(
      { error: "Unable to load content." },
      { status: 503 },
    );
  }
}
