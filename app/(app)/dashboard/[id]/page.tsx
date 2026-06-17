import { auth } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { qrCodes, subscriptions, folders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { QrDetailPreview } from "@/components/dashboard/QrDetailPreview";
import { MoveFolderSelect } from "@/components/dashboard/MoveFolderSelect";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button-link";
import { Button } from "@/components/ui/button";
import { Lock, Globe, QrCode, ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import type { Plan } from "@/lib/stripe";

type Props = { params: Promise<{ id: string }> };

export default async function QrDetailPage({ params }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { id } = await params;

  const [code, sub, userFolders] = await Promise.all([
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
    db.select().from(folders).where(eq(folders.userId, userId)).orderBy(folders.name),
  ]);

  if (!code[0]) notFound();

  const qr = code[0];
  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

  async function deleteCode() {
    "use server";
    const { userId: uid } = await auth();
    if (!uid) return;
    await db.delete(qrCodes).where(and(eq(qrCodes.id, id), eq(qrCodes.userId, uid)));
    revalidatePath("/dashboard");
    redirect("/dashboard");
  }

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
                <Lock className="h-3 w-3" /> Frozen
              </Badge>
            )}
          </div>
          {qr.type === "dynamic" && qr.destinationUrl && (
            <p className="text-sm text-muted-foreground mt-1 truncate max-w-xl">
              → <a href={qr.destinationUrl} target="_blank" rel="noopener" className="hover:underline">{qr.destinationUrl}</a>
            </p>
          )}
        </div>

        {/* Delete */}
        <form action={deleteCode}>
          <Button type="submit" variant="ghost" size="sm" className="gap-2 text-destructive hover:text-destructive">
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </form>
      </div>

      {/* Main content: QR preview + info */}
      <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-8 items-start">
        {/* QR preview + download */}
        <QrDetailPreview
          content={qr.content}
          designConfig={qr.designConfig}
          name={qr.name}
          shortCode={qr.shortCode}
        />

        {/* Info panel */}
        <div className="space-y-4">
          <div className="rounded-xl border p-4 space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Type</span>
              <span className="font-medium capitalize">{qr.type}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Created</span>
              <span className="font-medium">{new Date(qr.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
            {qr.type === "dynamic" && (
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Total scans</span>
                <span className="font-medium">{qr.totalScans.toLocaleString()}</span>
              </div>
            )}
            {qr.shortCode && (
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Short code</span>
                <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{qr.shortCode}</span>
              </div>
            )}
            {/* Folder assignment */}
            <MoveFolderSelect
              qrId={qr.id}
              currentFolderId={qr.folderId}
              folders={userFolders}
            />
          </div>

          {/* Frozen explanation */}
          {qr.isFrozen && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
              <strong>This code is frozen.</strong> It still redirects to its last saved URL ({qr.frozenUrl}).{" "}
              <Link href="/pricing" className="underline">Upgrade to Pro</Link> to edit the destination.
            </div>
          )}
        </div>
      </div>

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
