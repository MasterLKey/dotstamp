import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { subscriptions, qrCodes } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import type Stripe from "stripe";

// Stripe requires the raw body for signature verification
export const runtime = "nodejs";

async function freezeUserDynamicCodes(userId: string) {
  // On downgrade/cancel: freeze all dynamic codes so they still redirect
  // to their last destination but can't be updated without a paid plan
  const codes = await db
    .select()
    .from(qrCodes)
    .where(and(eq(qrCodes.userId, userId), eq(qrCodes.type, "dynamic")));

  for (const code of codes) {
    await db
      .update(qrCodes)
      .set({
        isFrozen: true,
        frozenUrl: code.destinationUrl ?? code.frozenUrl,
        updatedAt: new Date(),
      })
      .where(eq(qrCodes.id, code.id));
  }
}

async function unfreezeDynamicCodes(userId: string) {
  await db
    .update(qrCodes)
    .set({ isFrozen: false, updatedAt: new Date() })
    .where(and(eq(qrCodes.userId, userId), eq(qrCodes.type, "dynamic")));
}

function planFromPriceId(priceId: string): "free" | "pro" | "team" {
  const proMonthly = process.env.NEXT_PUBLIC_STRIPE_PRO_MONTHLY_PRICE_ID;
  const proYearly = process.env.NEXT_PUBLIC_STRIPE_PRO_YEARLY_PRICE_ID;
  const teamMonthly = process.env.NEXT_PUBLIC_STRIPE_TEAM_MONTHLY_PRICE_ID;
  const teamYearly = process.env.NEXT_PUBLIC_STRIPE_TEAM_YEARLY_PRICE_ID;

  if (priceId === proMonthly || priceId === proYearly) return "pro";
  if (priceId === teamMonthly || priceId === teamYearly) return "team";
  return "free";
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      if (!userId || !session.subscription) break;

      const sub = await stripe.subscriptions.retrieve(
        session.subscription as string
      );
      const priceId = sub.items.data[0]?.price.id;
      const plan = planFromPriceId(priceId);

      // current_period_end moved to sub.items.data[0].current_period_end in newer Stripe API
      const periodEnd = (sub as unknown as { current_period_end?: number }).current_period_end
        ?? sub.items?.data?.[0]?.current_period_end;

      await db
        .insert(subscriptions)
        .values({
          id: sub.id,
          userId,
          stripeCustomerId: session.customer as string,
          plan,
          status: sub.status as "active",
          currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        })
        .onConflictDoUpdate({
          target: subscriptions.id,
          set: {
            plan,
            status: sub.status as "active",
            currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : null,
            cancelAtPeriodEnd: sub.cancel_at_period_end,
            updatedAt: new Date(),
          },
        });

      // User upgraded — unfreeze their codes
      await unfreezeDynamicCodes(userId);
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const priceId = sub.items.data[0]?.price.id;
      const plan = planFromPriceId(priceId);

      const existing = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, sub.id))
        .limit(1);

      if (existing.length === 0) break;
      const userId = existing[0].userId;

      const updatedPeriodEnd = (sub as unknown as { current_period_end?: number }).current_period_end
        ?? sub.items?.data?.[0]?.current_period_end;

      await db
        .update(subscriptions)
        .set({
          plan,
          status: sub.status as "active",
          currentPeriodEnd: updatedPeriodEnd ? new Date(updatedPeriodEnd * 1000) : null,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.id, sub.id));

      // If plan downgraded to free (cancel_at_period_end true), freeze codes now
      if (sub.cancel_at_period_end || sub.status === "canceled") {
        await freezeUserDynamicCodes(userId);
      } else {
        await unfreezeDynamicCodes(userId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;

      const existing = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.id, sub.id))
        .limit(1);

      if (existing.length === 0) break;
      const userId = existing[0].userId;

      await db
        .update(subscriptions)
        .set({ status: "canceled", plan: "free", updatedAt: new Date() })
        .where(eq(subscriptions.id, sub.id));

      // Freeze codes — they continue to redirect to their last URL
      await freezeUserDynamicCodes(userId);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
