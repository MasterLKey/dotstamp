import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { nanoid } from "nanoid";

export const r2 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.R2_BUCKET!;

export type UploadCategory = "logos" | "exports";

export function buildKey(category: UploadCategory, userId: string, filename: string): string {
  const ext = filename.split(".").pop() ?? "bin";
  return `${category}/${userId}/${nanoid()}.${ext}`;
}

/**
 * Generate a presigned PUT URL so the browser can upload directly to R2
 * without the file passing through the Next.js server.
 */
export async function getPresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn = 300
): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2, command, { expiresIn });
}

/**
 * Delete an object from R2 by key.
 */
export async function deleteObject(key: string): Promise<void> {
  await r2.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

/**
 * Build a public URL for an R2 object (requires the bucket to have a public domain configured).
 */
export function getPublicUrl(key: string): string {
  const endpoint = process.env.R2_ENDPOINT!;
  return `${endpoint}/${BUCKET}/${key}`;
}
