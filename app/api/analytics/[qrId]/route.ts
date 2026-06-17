import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { qrCodes, scans, subscriptions } from "@/lib/db/schema";
import { eq, and, gte, sql, desc } from "drizzle-orm";
import type { Plan } from "@/lib/stripe";

type Params = Promise<{ qrId: string }>;

export async function GET(req: NextRequest, { params }: { params: Params }) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Check plan — analytics is Pro+
  const sub = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";
  if (plan === "free") {
    return NextResponse.json({ error: "Analytics requires Pro plan", upgradeRequired: true }, { status: 403 });
  }

  const { qrId } = await params;

  // Verify ownership
  const [code] = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.id, qrId), eq(qrCodes.userId, userId)))
    .limit(1);

  if (!code) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const days = Math.min(parseInt(searchParams.get("days") ?? "30"), 90);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const csv = searchParams.get("format") === "csv";

  // Scans over time (daily buckets)
  const dailyScans = await db
    .select({
      date: sql<string>`DATE(${scans.scannedAt})`.as("date"),
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(sql`DATE(${scans.scannedAt})`)
    .orderBy(sql`DATE(${scans.scannedAt})`);

  // Device breakdown
  const deviceBreakdown = await db
    .select({
      deviceType: scans.deviceType,
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(scans.deviceType);

  // Country breakdown (top 10)
  const countryBreakdown = await db
    .select({
      country: scans.country,
      countryCode: scans.countryCode,
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(scans.country, scans.countryCode)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(10);

  // OS breakdown
  const osBreakdown = await db
    .select({
      os: scans.os,
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(scans.os)
    .orderBy(desc(sql`COUNT(*)`));

  // Scan by hour of day (0-23, UTC)
  const hourlyScans = await db
    .select({
      hour: sql<number>`EXTRACT(HOUR FROM ${scans.scannedAt})::int`.as("hour"),
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(sql`EXTRACT(HOUR FROM ${scans.scannedAt})`)
    .orderBy(sql`EXTRACT(HOUR FROM ${scans.scannedAt})`);

  // Browser breakdown (top 8)
  const browserBreakdown = await db
    .select({
      browser: scans.browser,
      count: sql<number>`COUNT(*)`.as("count"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)))
    .groupBy(scans.browser)
    .orderBy(desc(sql`COUNT(*)`))
    .limit(8);

  // Total unique scans (by ipHash)
  const [totals] = await db
    .select({
      total: sql<number>`COUNT(*)`.as("total"),
      unique: sql<number>`COUNT(DISTINCT ${scans.ipHash})`.as("unique"),
    })
    .from(scans)
    .where(and(eq(scans.qrCodeId, qrId), gte(scans.scannedAt, since)));

  if (csv) {
    // CSV export of raw daily data
    const header = "date,scans\n";
    const rows = dailyScans.map((r) => `${r.date},${r.count}`).join("\n");
    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${code.name}-analytics.csv"`,
      },
    });
  }

  return NextResponse.json({
    code: { id: code.id, name: code.name, totalScans: code.totalScans },
    period: { days, since },
    totals,
    dailyScans,
    deviceBreakdown,
    countryBreakdown,
    osBreakdown,
    hourlyScans,
    browserBreakdown,
  });
}
