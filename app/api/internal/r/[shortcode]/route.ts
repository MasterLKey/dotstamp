import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { qrCodes, scans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

/**
 * Internal redirect lookup endpoint — called by the Cloudflare Worker.
 * Protected by INTERNAL_API_TOKEN to prevent abuse.
 *
 * GET /api/internal/r/:shortcode?ua=...&ip=...&referer=...&country=...&city=...
 * Returns: { target: string }
 */

function parseDevice(ua: string): "mobile" | "tablet" | "desktop" | "unknown" {
  if (!ua) return "unknown";
  const lower = ua.toLowerCase();
  if (/ipad|tablet|kindle|playbook|silk/.test(lower)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|windows phone/.test(lower)) return "mobile";
  return "desktop";
}

function parseOs(ua: string): string {
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os x/i.test(ua)) return "macOS";
  if (/android/i.test(ua)) return "Android";
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Unknown";
}

async function hashIp(ip: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(ip + (process.env.INTERNAL_API_TOKEN ?? ""));
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shortcode: string }> }
) {
  // Validate internal token
  const token = req.headers.get("x-internal-token");
  if (!process.env.INTERNAL_API_TOKEN || token !== process.env.INTERNAL_API_TOKEN) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { shortcode } = await params;
  const { searchParams } = new URL(req.url);

  const ua = searchParams.get("ua") ?? "";
  const ip = searchParams.get("ip") ?? "unknown";
  const referer = searchParams.get("referer") ?? undefined;
  const country = searchParams.get("country") ?? undefined;
  const city = searchParams.get("city") ?? undefined;
  const region = searchParams.get("region") ?? undefined;

  const [code] = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.shortCode, shortcode))
    .limit(1);

  if (!code) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const target = code.isFrozen ? code.frozenUrl : code.destinationUrl;
  if (!target) {
    return NextResponse.json({ error: "No target" }, { status: 404 });
  }

  // Log scan fire-and-forget
  hashIp(ip).then((ipHash) => {
    db.insert(scans)
      .values({
        id: nanoid(),
        qrCodeId: code.id,
        ipHash,
        country: country ?? null,
        city: city ?? null,
        region: region ?? null,
        deviceType: parseDevice(ua),
        os: parseOs(ua),
        browser: null,
        referer: referer ?? null,
      })
      .catch(console.error);

    db.update(qrCodes)
      .set({ totalScans: (code.totalScans ?? 0) + 1, updatedAt: new Date() })
      .where(eq(qrCodes.id, code.id))
      .catch(console.error);
  });

  return NextResponse.json({ target });
}
