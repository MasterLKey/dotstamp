import Link from "next/link";
import { QrCode } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <QrCode className="h-5 w-5 text-primary" />
            <span>qr_maker</span>
          </Link>
          <nav className="flex items-center gap-3">
            <ButtonLink href="/pricing" variant="ghost" size="sm">Pricing</ButtonLink>
            <ButtonLink href="/sign-in" variant="ghost" size="sm">Sign in</ButtonLink>
            <ButtonLink href="/sign-up" size="sm">Get started free</ButtonLink>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-8">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-sm text-muted-foreground flex-wrap gap-4">
          <p>© {new Date().getFullYear()} qr_maker. Beautiful QR codes that work forever.</p>
          <div className="flex gap-4">
            <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
