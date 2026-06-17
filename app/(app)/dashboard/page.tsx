import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { qrCodes, subscriptions, folders } from "@/lib/db/schema";
import { eq, and, isNull, desc } from "drizzle-orm";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, QrCode, BarChart2, Globe, Lock } from "lucide-react";
import type { Plan } from "@/lib/stripe";
import { QrCardPreview } from "@/components/dashboard/QrCardPreview";
import { FolderSidebar } from "@/components/dashboard/FolderSidebar";

type Props = {
  searchParams: Promise<{ folder?: string }>;
};

export default async function DashboardPage({ searchParams }: Props) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { folder: folderParam } = await searchParams;

  // Fetch all data in parallel
  const [allCodes, sub, userFolders] = await Promise.all([
    db
      .select()
      .from(qrCodes)
      .where(and(eq(qrCodes.userId, userId), eq(qrCodes.isArchived, false)))
      .orderBy(desc(qrCodes.createdAt)),
    db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1),
    db.select().from(folders).where(eq(folders.userId, userId)).orderBy(folders.name),
  ]);

  const plan: Plan = (sub[0]?.plan as Plan) ?? "free";

  // Filter by folder for display
  let codes = allCodes;
  if (folderParam === "none") {
    codes = allCodes.filter((c) => !c.folderId);
  } else if (folderParam) {
    codes = allCodes.filter((c) => c.folderId === folderParam);
  }

  // Build count map for sidebar
  const qrCountByFolder: Record<string, number> = { "": 0 };
  for (const code of allCodes) {
    const key = code.folderId ?? "";
    qrCountByFolder[key] = (qrCountByFolder[key] ?? 0) + 1;
  }

  const activeFolder = userFolders.find((f) => f.id === folderParam);
  const sectionTitle = folderParam === "none"
    ? "Uncategorised"
    : activeFolder?.name ?? "All codes";

  return (
    <div className="flex gap-6 items-start">
      {/* Folder sidebar */}
      <aside className="w-48 shrink-0 sticky top-20">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
          Folders
        </p>
        <FolderSidebar
          initialFolders={userFolders}
          qrCountByFolder={qrCountByFolder}
          totalCount={allCodes.length}
        />
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">{sectionTitle}</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {codes.length} code{codes.length !== 1 ? "s" : ""} · {plan === "free" ? "Free plan" : `${plan.charAt(0).toUpperCase() + plan.slice(1)} plan`}
            </p>
          </div>
          <ButtonLink href="/dashboard/create" size="sm" className="gap-2">
            <Plus className="h-4 w-4" /> New QR Code
          </ButtonLink>
        </div>

        {/* Plan banner */}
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

        {/* QR grid */}
        {codes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed py-20 gap-4 text-muted-foreground">
            <QrCode className="h-12 w-12" />
            <div className="text-center">
              <p className="font-medium">
                {folderParam ? "No codes in this folder" : "No QR codes yet"}
              </p>
              <p className="text-sm">
                {folderParam ? "Move codes here from the QR detail page." : "Create your first one — it only takes a few seconds."}
              </p>
            </div>
            {!folderParam && (
              <ButtonLink href="/dashboard/create">
                <Plus className="h-4 w-4 mr-2" /> Create QR Code
              </ButtonLink>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {codes.map((code) => (
              <Link key={code.id} href={`/dashboard/${code.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="p-4 space-y-3">
                    <div className="rounded-lg bg-muted flex items-center justify-center p-3">
                      <QrCardPreview
                        content={code.content}
                        designConfig={code.designConfig}
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-sm truncate">{code.name}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={code.type === "dynamic" ? "default" : "secondary"} className="text-xs">
                          {code.type === "dynamic" ? <Globe className="h-2.5 w-2.5 mr-1" /> : null}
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
    </div>
  );
}
