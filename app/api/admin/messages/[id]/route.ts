import { NextResponse } from "next/server";
import { z } from "zod";

import {
  deleteContactMessage,
  setContactMessageRead,
} from "@/lib/contact/repository";
import {
  parseJsonBody,
  requireAdminSession,
  requireDatabase,
} from "@/lib/http/api";

export const runtime = "nodejs";

const patchSchema = z.strictObject({ read: z.boolean() });

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/admin/messages/[id]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { id } = await context.params;
  const body = await parseJsonBody<unknown>(request);
  const parsed = patchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid read status." }, { status: 400 });
  }

  try {
    const updated = await setContactMessageRead(id, parsed.data.read);
    if (!updated) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (error) {
    console.error("[messages] Failed to update message:", error);
    return NextResponse.json(
      { error: "Unable to update message." },
      { status: 503 },
    );
  }
}

export async function DELETE(
  _: Request,
  context: RouteContext<"/api/admin/messages/[id]">,
) {
  const auth = await requireAdminSession();
  if (auth.response) return auth.response;

  const dbError = requireDatabase();
  if (dbError) return dbError;

  const { id } = await context.params;

  try {
    const deleted = await deleteContactMessage(id);
    if (!deleted) {
      return NextResponse.json({ error: "Message not found." }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[messages] Failed to delete message:", error);
    return NextResponse.json(
      { error: "Unable to delete message." },
      { status: 503 },
    );
  }
}
