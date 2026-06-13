import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { qrCodes, scans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

// Run on the Node.js runtime so we can write scan data to Postgres.
// For very high traffic, move scan logging to a background queue.
export const runtime = "nodejs";

function parseDevice(ua: string): "mobile" | "tablet" | "desktop" | "unknown" {
  if (!ua) return "unknown";
  const lower = ua.toLowerCase();
  if (/ipad|tablet|kindle|playbook|silk/.test(lower)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|windows phone/.test(lower))
    return "mobile";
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
  const data = encoder.encode(ip + process.env.CLERK_SECRET_KEY);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 16); // keep only 16 chars — enough for deduplication, not reversible
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shortcode: string }> }
) {
  const { shortcode } = await params;

  const [code] = await db
    .select()
    .from(qrCodes)
    .where(eq(qrCodes.shortCode, shortcode))
    .limit(1);

  if (!code) {
    return NextResponse.redirect(
      new URL("/not-found", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Determine redirect target: frozen codes go to frozenUrl, active go to destinationUrl
  const target = code.isFrozen ? code.frozenUrl : code.destinationUrl;

  if (!target) {
    return NextResponse.redirect(
      new URL("/not-found", process.env.NEXT_PUBLIC_APP_URL!)
    );
  }

  // Log scan asynchronously — don't block the redirect
  const ua = req.headers.get("user-agent") ?? "";
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const referer = req.headers.get("referer") ?? undefined;

  // Geo data from Cloudflare or Vercel headers (falls back to empty)
  const country = req.headers.get("cf-ipcountry") ?? req.headers.get("x-vercel-ip-country") ?? undefined;
  const city = req.headers.get("cf-ipcity") ?? req.headers.get("x-vercel-ip-city") ?? undefined;
  const region = req.headers.get("cf-region") ?? req.headers.get("x-vercel-ip-country-region") ?? undefined;

  // Fire-and-forget scan log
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

    // Increment scan counter
    db.update(qrCodes)
      .set({ totalScans: (code.totalScans ?? 0) + 1, updatedAt: new Date() })
      .where(eq(qrCodes.id, code.id))
      .catch(console.error);
  });

  return NextResponse.redirect(target, 302);
}
