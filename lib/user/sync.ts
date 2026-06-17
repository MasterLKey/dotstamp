import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

/**
 * Upserts the currently signed-in Clerk user into the local `users` table.
 * Safe to call on every authenticated request — it's a no-op if the user
 * already exists, and very fast (single indexed query).
 */
export async function syncUser() {
  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email =
    clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)
      ?.emailAddress ?? clerkUser.emailAddresses[0]?.emailAddress ?? "";

  const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;

  await db
    .insert(users)
    .values({
      id: clerkUser.id,
      email,
      name,
      imageUrl: clerkUser.imageUrl ?? null,
    })
    .onConflictDoUpdate({
      target: users.id,
      set: {
        email,
        name,
        imageUrl: clerkUser.imageUrl ?? null,
        updatedAt: new Date(),
      },
    });

  return clerkUser.id;
}
