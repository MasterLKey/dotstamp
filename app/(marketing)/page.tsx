import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  X,
  QrCode,
  Shield,
  Palette,
  BarChart2,
  Folder,
  Zap,
  Smartphone,
  Globe,
  Download,
  ChevronDown,
} from "lucide-react";

// ── Data ──────────────────────────────────────────────────────────────────────

const STATS = [
  { value: "20+",     label: "QR code types"            },
  { value: "Free",    label: "Static codes, forever"    },
  { value: "$0",      label: "To get started"           },
  { value: "Always",  label: "On — codes never break"   },
];

const FEATURES = [
  {
    icon: Palette,
    title: "Design-first editor",
    description:
      "15+ dot styles, eye frame combinations, gradient fills, logo embedding, and a live mobile-scale preview. The most capable QR editor available at any price point.",
    highlights: ["Custom shapes & gradients", "Logo upload free", "Real-time preview"],
  },
  {
    icon: Shield,
    title: "Codes that work forever",
    description:
      "Dynamic codes keep redirecting to their last saved URL even after you downgrade or cancel. No ransom screens, no broken campaigns, no panic before a big event.",
    highlights: ["Static codes free & permanent", "Frozen redirect on downgrade", "No 14-day traps"],
  },
  {
    icon: BarChart2,
    title: "Scan analytics",
    description:
      "Total and unique scans, device breakdown, top countries with flags, OS distribution, and a scan-by-hour heatmap. Know when and where your codes are performing.",
    highlights: ["7 / 30 / 90 day windows", "Device & location breakdown", "CSV export"],
  },
  {
    icon: Folder,
    title: "Folders & brand presets",
    description:
      "Organise codes into folders by campaign or client. Save your brand colours, logo, and style as a named preset and apply it to any new code in one click.",
    highlights: ["Unlimited folders", "One-click brand apply", "Team-shared kits on Team plan"],
  },
  {
    icon: Globe,
    title: "Dynamic redirects",
    description:
      "Update where a dynamic code points without reprinting. Our Cloudflare Worker delivers redirects at the edge — millisecond latency anywhere in the world.",
    highlights: ["Edge redirects (no cold start)", "Update destination anytime", "Scan logging & analytics"],
  },
  {
    icon: Download,
    title: "High-quality exports",
    description:
      "Download as PNG up to 3000px, SVG (vector, infinitely scalable), or JPEG. No watermarks, no account lock-in on exports, even on the free plan.",
    highlights: ["PNG, SVG, JPEG", "Up to 3000px on paid plans", "No watermarks ever"],
  },
];

const STEPS = [
  {
    step: "1",
    title: "Design your code",
    description:
      "Pick a content type, customise dots, colours, logo, and frame in the live editor. See exactly how it looks at mobile scale before saving.",
  },
  {
    step: "2",
    title: "Save or download",
    description:
      "Download instantly for print (PNG / SVG / JPEG) or save to your dashboard to track scans, update destinations, and organise into folders.",
  },
  {
    step: "3",
    title: "Share with confidence",
    description:
      "Print on menus, packaging, flyers, or presentations. Static codes work forever. Dynamic codes let you update the destination if plans change.",
  },
];

// Competitor comparison (data from market research)
const COMPARISON_ROWS = [
  {
    feature: "Free static codes",
    us: true,
    qrtiger: true,
    flowcode: true,
    monkey: true,
  },
  {
    feature: "Free dynamic codes",
    us: "3 (frozen on cancel)",
    qrtiger: "3 (500 scan cap)",
    flowcode: "2 editable",
    monkey: false,
  },
  {
    feature: "Codes survive cancellation",
    us: true,
    qrtiger: false,
    flowcode: "Partial",
    monkey: "N/A",
  },
  {
    feature: "Monthly billing available",
    us: true,
    qrtiger: "Pro only ($7/mo)",
    flowcode: false,
    monkey: "N/A",
  },
  {
    feature: "Logo upload on free plan",
    us: true,
    qrtiger: false,
    flowcode: false,
    monkey: true,
  },
  {
    feature: "Analytics entry price",
    us: "$9/mo",
    qrtiger: "$7/mo",
    flowcode: "$25/mo",
    monkey: "Not available",
  },
  {
    feature: "No watermark (free)",
    us: true,
    qrtiger: true,
    flowcode: false,
    monkey: true,
  },
  {
    feature: "Team workspace entry price",
    us: "$29/mo",
    qrtiger: "$89/mo",
    flowcode: "$250/mo",
    monkey: "Not available",
  },
  {
    feature: "SVG download on free plan",
    us: true,
    qrtiger: true,
    flowcode: true,
    monkey: true,
  },
];

const REVIEW_QUOTES = [
  {
    text: "My dynamic QR codes were disabled without warning, which caused me to spend over £60 on professional flyers that no longer work.",
    source: "Trustpilot review of a competitor, Feb 2026",
  },
  {
    text: "I got totally scammed. They pretend to generate a QR code, then after 14 days they blackmail you to pay to keep it active.",
    source: "Capterra review of a competitor, Feb 2024",
  },
  {
    text: "The QR code was put inside my book. Supposedly free. After a few days it prompts me to pay. Now I have to pay to unpublish my book.",
    source: "Trustpilot review of a competitor, 2025",
  },
];

const FAQS = [
  {
    q: "What happens to my dynamic codes if I cancel?",
    a: "They enter a 'frozen redirect' state — they keep pointing to the last URL you set, so any printed materials or published links keep working. You just need an active plan to change where they go. No broken pages, no ransom screen.",
  },
  {
    q: "Do static codes ever expire?",
    a: "Never. A static QR code is just an image that encodes your data directly — it has no dependency on our servers. Once you download it, it works forever regardless of your account status.",
  },
  {
    q: "Is there a free trial? Do I need a credit card?",
    a: "The free plan is genuinely free with no time limit and no credit card required. Start creating immediately. Upgrade to Pro or Team when you need dynamic codes, analytics, or more presets.",
  },
  {
    q: "Can I switch between monthly and annual billing?",
    a: "Yes. You can start monthly and switch to annual at any time through the customer portal. Annual billing saves around 26% compared to monthly.",
  },
  {
    q: "How are dynamic redirects delivered?",
    a: "Dynamic codes point to Dotstamp's Cloudflare Worker which runs at the edge globally. When someone scans, the worker looks up the destination and issues a redirect in milliseconds — there's no server cold-start and no noticeable delay for the end user.",
  },
  {
    q: "Can I upgrade or downgrade at any time?",
    a: "Yes. Upgrades take effect immediately. Downgrades take effect at the end of your billing period, and your dynamic codes are frozen (not deleted) — they keep working as described above.",
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function CellValue({ value }: { value: boolean | string }) {
  if (value === true)
    return <Check className="h-4 w-4 text-green-500 mx-auto" />;
  if (value === false)
    return <X className="h-4 w-4 text-destructive/60 mx-auto" />;
  return <span className="text-xs text-muted-foreground">{value}</span>;
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <div>
      {/* ── Hero ── */}
      <section className="py-24 px-4 text-center max-w-5xl mx-auto">
        <Badge variant="secondary" className="mb-5 text-sm px-4 py-1.5">
          Free forever on static codes · No credit card required
        </Badge>
        <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.05]">
          Your brand,<br />
          <span className="text-primary">stamped in dots.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Dotstamp is the design-first QR code platform for small businesses. Stunning
          customisation, honest pricing, and a guarantee your codes keep
          working even if you change plans.
        </p>
        <div className="flex gap-3 justify-center flex-wrap mb-10">
          <ButtonLink href="/dashboard/create" size="lg" className="text-base px-10">
            Create QR Code — Free
          </ButtonLink>
          <ButtonLink href="/pricing" size="lg" variant="outline" className="text-base px-10">
            See Pricing
          </ButtonLink>
        </div>
        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground flex-wrap">
          {["Static codes free forever", "No credit card", "Codes never break", "Cancel anytime"].map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-green-500 shrink-0" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="border-y bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-primary">{s.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Up and running in under a minute</h2>
          <p className="text-muted-foreground mt-3">No setup, no onboarding wizard, no credit card.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((s) => (
            <div key={s.step} className="relative">
              <div className="flex items-start gap-4">
                <div className="shrink-0 h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  {s.step}
                </div>
                <div>
                  <h3 className="font-semibold mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-20 px-4 bg-muted/20 border-y">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">Everything your business needs</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Built for SMBs who need professional tools without enterprise pricing.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border bg-background p-6 space-y-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </div>
                <ul className="space-y-1.5 pt-1 border-t">
                  {f.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust / competitor pain ── */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold">Tired of codes that break?</h2>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
            Thousands of businesses have lost money printing materials with QR codes that stopped
            working after 14 days, or after they cancelled a subscription they no longer needed.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {REVIEW_QUOTES.map((q) => (
            <figure key={q.source} className="rounded-xl border bg-muted/30 p-5 space-y-3">
              <blockquote className="text-sm italic leading-relaxed">"{q.text}"</blockquote>
              <figcaption className="text-xs text-muted-foreground">— {q.source}</figcaption>
            </figure>
          ))}
        </div>
        <div className="rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900 p-7 text-center">
          <div className="flex justify-center mb-3">
            <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
              <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <h3 className="font-bold text-green-900 dark:text-green-300 text-lg mb-2">
            Our promise: your codes never break.
          </h3>
          <p className="text-sm text-green-800 dark:text-green-400 max-w-2xl mx-auto leading-relaxed">
            Static codes are permanent — they live as files with no server dependency.
            Dynamic codes on a paid plan continue redirecting to their last saved URL even after you cancel.
            You just need an active plan to <em>change</em> the destination.
            No 14-day traps. No ransom screens. No broken campaigns.
          </p>
        </div>
      </section>

      {/* ── Comparison table ── */}
      <section className="py-20 px-4 bg-muted/20 border-y">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">How we compare</h2>
            <p className="text-muted-foreground mt-3">
              The honest comparison. No cherry-picked metrics.
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border bg-background">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 font-semibold w-[38%]">Feature</th>
                  <th className="p-4 text-center font-bold text-primary">Dotstamp</th>
                  <th className="p-4 text-center font-medium text-muted-foreground">QR Tiger</th>
                  <th className="p-4 text-center font-medium text-muted-foreground">Flowcode</th>
                  <th className="p-4 text-center font-medium text-muted-foreground">QR Monkey</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, i) => (
                  <tr key={row.feature} className={i % 2 === 0 ? "bg-muted/20" : ""}>
                    <td className="p-4 text-muted-foreground">{row.feature}</td>
                    <td className="p-4 text-center font-medium text-foreground">
                      <CellValue value={row.us} />
                    </td>
                    <td className="p-4 text-center">
                      <CellValue value={row.qrtiger} />
                    </td>
                    <td className="p-4 text-center">
                      <CellValue value={row.flowcode} />
                    </td>
                    <td className="p-4 text-center">
                      <CellValue value={row.monkey} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-4">
            Competitor data sourced from public pricing pages and help docs, June 2026.
          </p>
        </div>
      </section>

      {/* ── Pricing teaser ── */}
      <section className="py-20 px-4 max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-4">Simple, honest pricing</h2>
        <p className="text-muted-foreground mb-10 max-w-xl mx-auto">
          Monthly billing. No annual lock-in required. Cheaper than every competitor at
          equivalent feature levels.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left mb-8">
          {[
            { name: "Free",  price: "$0",   tagline: "Static codes, 3 dynamic, full design editor"           },
            { name: "Pro",   price: "$9/mo", tagline: "Unlimited dynamic codes + analytics + presets", best: true },
            { name: "Team",  price: "$29/mo", tagline: "5 seats, shared brand kit, folder permissions"        },
          ].map((t) => (
            <div
              key={t.name}
              className={`rounded-xl border p-5 space-y-2 ${t.best ? "border-primary bg-primary/5" : ""}`}
            >
              {t.best && <Badge className="text-xs">Most popular</Badge>}
              <p className="font-bold text-lg">{t.name}</p>
              <p className="text-2xl font-extrabold">{t.price}</p>
              <p className="text-sm text-muted-foreground">{t.tagline}</p>
            </div>
          ))}
        </div>
        <ButtonLink href="/pricing" size="lg" variant="outline" className="px-10">
          See full pricing & features
        </ButtonLink>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 px-4 bg-muted/20 border-y">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently asked questions</h2>
          <div className="space-y-0 divide-y rounded-xl border bg-background overflow-hidden">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group p-5 cursor-pointer">
                <summary className="flex items-center justify-between gap-4 list-none font-medium text-sm select-none">
                  {faq.q}
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-24 px-4 bg-primary text-primary-foreground text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex justify-center">
            <div className="h-14 w-14 rounded-2xl bg-primary-foreground/10 flex items-center justify-center">
              <QrCode className="h-7 w-7" />
            </div>
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight">
            Ready to make better QR codes?
          </h2>
          <p className="text-primary-foreground/80 text-lg">
            Start for free in under a minute. No credit card. No expiry. Your codes keep
            working whether you upgrade, downgrade, or cancel.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <ButtonLink
              href="/dashboard/create"
              size="lg"
              variant="secondary"
              className="text-base px-10"
            >
              Create Your First QR Code
            </ButtonLink>
            <ButtonLink
              href="/pricing"
              size="lg"
              variant="outline"
              className="text-base px-10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
            >
              View Pricing
            </ButtonLink>
          </div>
          <div className="flex items-center justify-center gap-5 text-sm text-primary-foreground/60 flex-wrap pt-2">
            {["Free forever on static codes", "No annual commitment", "Cancel anytime"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 shrink-0" /> {t}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
