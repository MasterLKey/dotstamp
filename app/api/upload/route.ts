import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { buildKey, getPresignedUploadUrl } from "@/lib/r2";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/svg+xml", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const R2_CONFIGURED =
  !!process.env.R2_ENDPOINT &&
  !!process.env.R2_ACCESS_KEY_ID &&
  !!process.env.R2_SECRET_ACCESS_KEY &&
  !!process.env.R2_BUCKET;

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { filename, contentType, size } = (await req.json()) as {
    filename: string;
    contentType: string;
    size: number;
  };

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json({ error: "File type not allowed" }, { status: 400 });
  }

  if (size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File too large (max 5 MB)" }, { status: 400 });
  }

  // When R2 isn't configured (local dev), signal the client to use a local blob URL
  if (!R2_CONFIGURED) {
    return NextResponse.json({ localFallback: true });
  }

  try {
    const key = buildKey("logos", userId, filename);
    const uploadUrl = await getPresignedUploadUrl(key, contentType);
    return NextResponse.json({ uploadUrl, key });
  } catch (err) {
    console.error("[upload] R2 presign failed:", err);
    return NextResponse.json({ error: "Storage not available" }, { status: 503 });
  }
}
