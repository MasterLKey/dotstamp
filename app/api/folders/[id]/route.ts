import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { folders, qrCodes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

type Params = Promise<{ id: string }>;

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { name } = await req.json() as { name: string };
  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(folders)
    .where(and(eq(folders.id, id), eq(folders.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.update(folders).set({ name: name.trim() }).where(eq(folders.id, id));

  const [updated] = await db.select().from(folders).where(eq(folders.id, id));
  return NextResponse.json({ folder: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [existing] = await db
    .select()
    .from(folders)
    .where(and(eq(folders.id, id), eq(folders.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Unassign QR codes from this folder before deleting
  await db.update(qrCodes).set({ folderId: null }).where(eq(qrCodes.folderId, id));
  await db.delete(folders).where(eq(folders.id, id));

  return NextResponse.json({ success: true });
}
