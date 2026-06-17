import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { qrCodes, subscriptions } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { nanoid } from "nanoid";
import { canUseDynamicCodes } from "@/lib/stripe/plans";
import type { Plan } from "@/lib/stripe";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get("folderId");
  const archived = searchParams.get("archived") === "true";

  const conditions = [
    eq(qrCodes.userId, userId),
    eq(qrCodes.isArchived, archived),
  ];

  if (folderId) {
    conditions.push(eq(qrCodes.folderId, folderId));
  }

  const codes = await db
    .select()
    .from(qrCodes)
    .where(and(...conditions))
    .orderBy(desc(qrCodes.createdAt));

  return NextResponse.json({ codes });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, content, designConfig, isDynamic, destinationUrl, folderId } = body;

  if (!name || !content) {
    return NextResponse.json({ error: "name and content are required" }, { status: 400 });
  }

  if (isDynamic) {
    // Check plan limits for dynamic codes
    const sub = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1);

    const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

    const existingDynamic = await db
      .select()
      .from(qrCodes)
      .where(and(eq(qrCodes.userId, userId), eq(qrCodes.type, "dynamic")));

    if (!canUseDynamicCodes(plan, existingDynamic.length)) {
      return NextResponse.json(
        {
          error: "Dynamic code limit reached. Upgrade to Pro for unlimited dynamic codes.",
          upgradeRequired: true,
        },
        { status: 403 }
      );
    }
  }

  try {
    const id = nanoid();
    const shortCode = isDynamic ? nanoid(8) : null;

    await db.insert(qrCodes).values({
      id,
      userId,
      name,
      content,
      type: isDynamic ? "dynamic" : "static",
      shortCode,
      destinationUrl: isDynamic ? destinationUrl : null,
      designConfig: designConfig ?? {},
      folderId: folderId ?? null,
    });

    const [created] = await db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.id, id));

    return NextResponse.json({ code: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/qr]", err);
    return NextResponse.json({ error: "Failed to save QR code" }, { status: 500 });
  }
}
