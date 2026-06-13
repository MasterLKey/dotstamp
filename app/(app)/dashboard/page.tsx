import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { qrCodes, subscriptions } from "@/lib/db/schema";
import { eq, and, desc } from "drizzle-orm";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, QrCode, BarChart2, Globe, Lock } from "lucide-react";
import type { Plan } from "@/lib/stripe";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [codes, sub] = await Promise.all([
    db
      .select()
      .from(qrCodes)
      .where(and(eq(qrCodes.userId, userId), eq(qrCodes.isArchived, false)))
      .orderBy(desc(qrCodes.createdAt))
      .limit(50),
    db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1),
  ]);

  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Your QR Codes</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {codes.length} code{codes.length !== 1 ? "s" : ""} · {plan === "free" ? "Free plan" : `${plan.charAt(0).toUpperCase() + plan.slice(1)} plan`}
          </p>
        </div>
        <ButtonLink href="/dashboard/create" size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> New QR Code
        </ButtonLink>
      </div>

      {/* Plan banner for free users */}
      {plan === "free" && (
        <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-medium">Upgrade to Pro for unlimited dynamic codes and analytics</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              $9/mo · Your codes always work, even if you downgrade.
            </p>
          </div>
          <ButtonLink href="/pricing" size="sm">View Plans</ButtonLink>
        </div>
      )}

      {/* QR code grid */}
      {codes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-20 gap-4 text-muted-foreground">
          <QrCode className="h-12 w-12" />
          <div className="text-center">
            <p className="font-medium">No QR codes yet</p>
            <p className="text-sm">Create your first one — it only takes a few seconds.</p>
          </div>
          <ButtonLink href="/dashboard/create">
            <Plus className="h-4 w-4 mr-2" /> Create QR Code
          </ButtonLink>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {codes.map((code) => (
            <Link key={code.id} href={`/dashboard/${code.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4 space-y-3">
                  {/* QR placeholder */}
                  <div className="aspect-square rounded-lg bg-muted flex items-center justify-center">
                    <QrCode className="h-12 w-12 text-muted-foreground/40" />
                  </div>

                  <div className="space-y-1">
                    <p className="font-medium text-sm truncate">{code.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant={code.type === "dynamic" ? "default" : "secondary"} className="text-xs">
                        {code.type === "dynamic" ? (
                          <Globe className="h-2.5 w-2.5 mr-1" />
                        ) : null}
                        {code.type}
                      </Badge>
                      {code.isFrozen && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-2.5 w-2.5 mr-1" /> frozen
                        </Badge>
                      )}
                    </div>
                  </div>

                  {code.type === "dynamic" && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <BarChart2 className="h-3 w-3" />
                      <span>{code.totalScans.toLocaleString()} scans</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
