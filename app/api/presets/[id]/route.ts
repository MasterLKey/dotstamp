import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { brandPresets } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

type Params = Promise<{ id: string }>;

export async function DELETE(_req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [existing] = await db
    .select()
    .from(brandPresets)
    .where(and(eq(brandPresets.id, id), eq(brandPresets.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.delete(brandPresets).where(eq(brandPresets.id, id));
  return NextResponse.json({ success: true });
}

export async function PATCH(req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const [existing] = await db
    .select()
    .from(brandPresets)
    .where(and(eq(brandPresets.id, id), eq(brandPresets.userId, userId)))
    .limit(1);

  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { name, config } = await req.json();
  await db
    .update(brandPresets)
    .set({ name, config, updatedAt: new Date() })
    .where(eq(brandPresets.id, id));

  const [updated] = await db.select().from(brandPresets).where(eq(brandPresets.id, id));
  return NextResponse.json({ preset: updated });
}
