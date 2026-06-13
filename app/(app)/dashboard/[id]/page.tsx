import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { qrCodes, subscriptions } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Lock, Globe, QrCode, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Plan } from "@/lib/stripe";

type Props = { params: Promise<{ id: string }> };

export default async function QrDetailPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;

  const [code, sub] = await Promise.all([
    db
      .select()
      .from(qrCodes)
      .where(and(eq(qrCodes.id, id), eq(qrCodes.userId, userId)))
      .limit(1),
    db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId))
      .limit(1),
  ]);

  if (!code[0]) notFound();

  const qr = code[0];
  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

  return (
    <div className="space-y-8">
      {/* Back + header */}
      <div className="flex items-start gap-4 flex-wrap">
        <ButtonLink href="/dashboard" variant="ghost" size="sm" className="-ml-2 gap-1">
          <ArrowLeft className="h-4 w-4" /> Back
        </ButtonLink>

        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{qr.name}</h1>
            <Badge variant={qr.type === "dynamic" ? "default" : "secondary"}>
              {qr.type === "dynamic" ? <Globe className="h-3 w-3 mr-1" /> : <QrCode className="h-3 w-3 mr-1" />}
              {qr.type}
            </Badge>
            {qr.isFrozen && (
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" /> Frozen — redirecting to last saved URL
              </Badge>
            )}
          </div>
          {qr.type === "dynamic" && qr.destinationUrl && (
            <p className="text-sm text-muted-foreground mt-1 truncate max-w-xl">
              → <a href={qr.destinationUrl} target="_blank" rel="noopener" className="hover:underline">{qr.destinationUrl}</a>
            </p>
          )}
        </div>
      </div>

      {/* Frozen code explanation */}
      {qr.isFrozen && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
          <strong>Your code is frozen.</strong> It still works and redirects to its last saved URL ({qr.frozenUrl}).{" "}
          <Link href="/pricing" className="underline">Upgrade to Pro</Link> to change the destination.
        </div>
      )}

      {/* Analytics (Pro+) or upgrade prompt */}
      {qr.type === "dynamic" && (
        plan !== "free" ? (
          <AnalyticsDashboard qrId={qr.id} />
        ) : (
          <div className="rounded-xl border-2 border-dashed p-10 text-center space-y-3">
            <p className="font-medium">Analytics available on Pro</p>
            <p className="text-sm text-muted-foreground">
              Track scans, devices, locations and more. Your code has logged{" "}
              <strong>{qr.totalScans.toLocaleString()}</strong> total scans.
            </p>
            <ButtonLink href="/pricing" size="sm">Upgrade to Pro — $9/mo</ButtonLink>
          </div>
        )
      )}
    </div>
  );
}
