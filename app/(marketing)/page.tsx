import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import { Check, QrCode, Shield, Palette, BarChart2 } from "lucide-react";

const FEATURES = [
  {
    icon: Palette,
    title: "Design-first editor",
    description: "Custom shapes, gradients, logo embedding, and real-time preview. The most beautiful QR codes on the market.",
  },
  {
    icon: Shield,
    title: "Codes that work forever",
    description: "Dynamic codes keep redirecting to their last saved URL even if you downgrade. No ransom screens, no broken campaigns.",
  },
  {
    icon: BarChart2,
    title: "Scan analytics",
    description: "Track scans by device, location, and time. Know exactly when and where your codes are being scanned.",
  },
  {
    icon: QrCode,
    title: "20+ QR types",
    description: "URL, WiFi, vCard, email, SMS, WhatsApp, Instagram, location, and many more. Every use case covered.",
  },
];

const REVIEW_QUOTES = [
  {
    text: "My dynamic QR codes disabled without warning, which caused me to spend over £60 on flyers that no longer work.",
    source: "Competitor review (Trustpilot)",
  },
  {
    text: "I got totally scammed. They pretend to generate a QR code, then after 14 days they blackmail you to pay.",
    source: "Competitor review (Capterra)",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="py-20 px-4 text-center max-w-4xl mx-auto">
        <Badge variant="secondary" className="mb-4 text-sm px-4 py-1.5">
          Free forever on static codes · No credit card required
        </Badge>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
          Beautiful QR codes<br />
          <span className="text-primary">that work forever.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          The design-first QR code platform for small businesses. Stunning customisation,
          honest pricing, and a guarantee that your codes keep working even if you downgrade.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <ButtonLink href="/dashboard/create" size="lg" className="text-base px-8">
            Create QR Code — Free
          </ButtonLink>
          <ButtonLink href="/pricing" size="lg" variant="outline" className="text-base px-8">
            See Pricing
          </ButtonLink>
        </div>

        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground flex-wrap">
          {["Static codes free forever", "No credit card", "Codes never break"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="h-4 w-4 text-green-500" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/30 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Everything your business needs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <div className="shrink-0 h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust section */}
      <section className="py-16 px-4 max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-4">
          Tired of codes that break?
        </h2>
        <p className="text-muted-foreground mb-10 max-w-2xl mx-auto">
          Thousands of businesses have lost money printing materials with QR codes that stopped working.
          We built qr_maker to fix that.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-10">
          {REVIEW_QUOTES.map((q) => (
            <div key={q.source} className="rounded-xl border bg-muted/30 p-5">
              <p className="text-sm italic mb-3">"{q.text}"</p>
              <p className="text-xs text-muted-foreground">— {q.source}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-green-50 border border-green-200 p-6">
          <p className="font-semibold text-green-900 mb-2">
            Our promise: your codes never break.
          </p>
          <p className="text-sm text-green-800">
            Static codes are free and permanent — they live as files, not on our servers.
            Dynamic codes keep redirecting to their last URL even after you downgrade.
            Change the destination anytime with a paid plan.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary text-primary-foreground text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to make better QR codes?</h2>
        <p className="mb-8 text-primary-foreground/80">
          Start for free. No credit card required. Upgrade when you need dynamic codes or analytics.
        </p>
        <ButtonLink href="/dashboard/create" size="lg" variant="secondary" className="text-base px-10">
          Create Your First QR Code
        </ButtonLink>
      </section>
    </div>
  );
}
