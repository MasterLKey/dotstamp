import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { subscriptions } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ManageBillingButton } from "@/components/billing/ManageBillingButton";
import { PLAN_LIMITS } from "@/lib/stripe/plans";
import type { Plan } from "@/lib/stripe";

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const sub = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";
  const limits = PLAN_LIMITS[plan];

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Subscription card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Subscription
            <Badge variant={plan === "free" ? "secondary" : "default"}>
              {plan === "free" ? "Free" : plan.charAt(0).toUpperCase() + plan.slice(1)}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="text-muted-foreground">Dynamic codes</div>
            <div className="font-medium">
              {limits.dynamicCodes === "unlimited" ? "Unlimited" : `${limits.dynamicCodes} codes`}
            </div>

            <div className="text-muted-foreground">Analytics</div>
            <div className="font-medium">{limits.analytics ? "Included" : "Not included"}</div>

            <div className="text-muted-foreground">Brand presets</div>
            <div className="font-medium">
              {limits.brandPresets === "unlimited" ? "Unlimited" : `${limits.brandPresets} preset`}
            </div>

            <div className="text-muted-foreground">Bulk generation</div>
            <div className="font-medium">
              {limits.bulkGenerate === 0 ? "Not included" : `Up to ${limits.bulkGenerate} codes`}
            </div>

            <div className="text-muted-foreground">Team seats</div>
            <div className="font-medium">{limits.teamSeats} seat{limits.teamSeats > 1 ? "s" : ""}</div>
          </div>

          {plan !== "free" && sub[0] && (
            <div className="pt-2 text-sm text-muted-foreground">
              {sub[0].cancelAtPeriodEnd ? (
                <p className="text-amber-600">
                  Cancels on {sub[0].currentPeriodEnd?.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}.
                  Your codes will keep redirecting to their last saved URL.
                </p>
              ) : (
                <p>
                  Renews on {sub[0].currentPeriodEnd?.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}.
                </p>
              )}
            </div>
          )}

          <ManageBillingButton plan={plan} />
        </CardContent>
      </Card>
    </div>
  );
}
