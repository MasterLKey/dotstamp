import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { brandPresets, subscriptions } from "@/lib/db/schema";
import { eq, or, and } from "drizzle-orm";
import { nanoid } from "nanoid";
import { canUseBrandPresets } from "@/lib/stripe/plans";
import type { Plan } from "@/lib/stripe";

export async function GET(req: NextRequest) {
  const { userId, orgId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Return user's own presets + org-shared presets (if on Team tier)
  const conditions = [eq(brandPresets.userId, userId)];
  if (orgId) {
    conditions.push(eq(brandPresets.orgId, orgId));
  }

  const presets = await db
    .select()
    .from(brandPresets)
    .where(or(...conditions));

  return NextResponse.json({ presets });
}

export async function POST(req: NextRequest) {
  const { userId, orgId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sub = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);
  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

  // Count existing presets
  const existing = await db
    .select()
    .from(brandPresets)
    .where(eq(brandPresets.userId, userId));

  if (!canUseBrandPresets(plan, existing.length)) {
    return NextResponse.json(
      {
        error: "Brand preset limit reached. Upgrade to Pro for unlimited presets.",
        upgradeRequired: true,
      },
      { status: 403 }
    );
  }

  const { name, config, shareWithOrg } = await req.json();
  if (!name || !config) {
    return NextResponse.json({ error: "name and config are required" }, { status: 400 });
  }

  // Team tier: allow sharing preset with the whole org
  const presetOrgId = shareWithOrg && plan === "team" && orgId ? orgId : null;

  const id = nanoid();
  await db.insert(brandPresets).values({
    id,
    userId,
    orgId: presetOrgId,
    name,
    config,
  });

  const [created] = await db.select().from(brandPresets).where(eq(brandPresets.id, id));
  return NextResponse.json({ preset: created }, { status: 201 });
}
