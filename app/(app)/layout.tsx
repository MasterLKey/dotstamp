import Link from "next/link";
import { QrCode, LayoutDashboard, Settings, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { UserButton } from "@clerk/nextjs";
import { syncUser } from "@/lib/user/sync";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await syncUser();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Nav */}
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
            <QrCode className="h-5 w-5 text-primary" />
            <span>Dotstamp</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <ButtonLink href="/dashboard" variant="ghost" size="sm" className="gap-2">
              <LayoutDashboard className="h-4 w-4" /> Dashboard
            </ButtonLink>
            <ButtonLink href="/dashboard/settings" variant="ghost" size="sm" className="gap-2">
              <Settings className="h-4 w-4" /> Settings
            </ButtonLink>
          </nav>

          <div className="flex items-center gap-3">
            <ButtonLink href="/dashboard/create" size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> New QR Code
            </ButtonLink>
            <UserButton />
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 py-8 w-full">
        {children}
      </main>
    </div>
  );
}
