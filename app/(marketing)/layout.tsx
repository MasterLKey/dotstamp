import Link from "next/link";
import { QrCode } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { FooterQr } from "@/components/marketing/FooterQr";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
            <QrCode className="h-5 w-5 text-primary" />
            <span>Dotstamp</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/pricing"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-md hover:bg-muted"
            >
              Pricing
            </Link>
            <Link
              href="#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-md hover:bg-muted"
            >
              Features
            </Link>
            <Link
              href="#faq"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-md hover:bg-muted"
            >
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ButtonLink href="/sign-in" variant="ghost" size="sm">
              Sign in
            </ButtonLink>
            <ButtonLink href="/sign-up" size="sm">
              Get started free
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div className="md:col-span-2 space-y-3">
              <Link href="/" className="flex items-center gap-2 font-bold text-base">
                <QrCode className="h-5 w-5 text-primary" />
                <span>Dotstamp</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-xs leading-relaxed">
                The design-first QR code platform for small businesses. Beautiful codes,
                honest pricing, and codes that work forever.
              </p>
              <FooterQr />
            </div>

            {/* Product */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Product
              </p>
              <ul className="space-y-2">
                {[
                  { label: "Create QR Code",  href: "/dashboard/create" },
                  { label: "Pricing",          href: "/pricing"          },
                  { label: "Sign in",          href: "/sign-in"          },
                  { label: "Get started free", href: "/sign-up"          },
                ].map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Features
              </p>
              <ul className="space-y-2">
                {[
                  "Design editor",
                  "Dynamic codes",
                  "Scan analytics",
                  "Brand presets",
                  "Folder organisation",
                ].map((l) => (
                  <li key={l}>
                    <span className="text-sm text-muted-foreground">{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t pt-6 flex items-center justify-between gap-4 flex-wrap text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} Dotstamp. Beautiful QR codes that work forever.</p>
            <p>Cheaper than QR Tiger, Flowcode, and Uniqode — and your codes never break.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
