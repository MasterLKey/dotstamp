import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { qrCodes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

type Params = Promise<{ id: string }>;

export async function GET(_req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [code] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
    .limit(1);

  if (!code) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ code });
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [existing] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const allowedFields = ["name", "destinationUrl", "designConfig", "folderId", "isArchived"];
  const updates: Record<string, unknown> = { updatedAt: new Date() };

  for (const field of allowedFields) {
    if (field in body) updates[field] = body[field];
  }

  // If updating destinationUrl on a non-frozen dynamic code, update frozenUrl too
  if ("destinationUrl" in body && existing.type === "dynamic" && !existing.isFrozen) {
    updates.frozenUrl = body.destinationUrl;
  }

  await db.update(qrCodes).set(updates).where(eq(qrCodes.id, id));

  const [updated] = await db.select().from(qrCodes).where(eq(qrCodes.id, id));
  return NextResponse.json({ code: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [existing] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.delete(qrCodes).where(eq(qrCodes.id, id));
  return NextResponse.json({ success: true });
}
