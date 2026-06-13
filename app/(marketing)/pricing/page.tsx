"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface PricingTier {
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  description: string;
  features: string[];
  cta: string;
  href: string;
  highlighted?: boolean;
  plan: "free" | "pro" | "team";
}

const TIERS: PricingTier[] = [
  {
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    plan: "free",
    description: "Perfect for getting started. No credit card, no tricks.",
    cta: "Get started free",
    href: "/sign-up",
    features: [
      "Unlimited static QR codes",
      "3 dynamic codes (frozen on cancel)",
      "Full design customisation",
      "Logo embedding",
      "SVG, PNG, PDF download",
      "1 brand preset",
      "No watermark ever",
      "Codes work forever",
    ],
  },
  {
    name: "Pro",
    monthlyPrice: 9,
    yearlyPrice: 79,
    plan: "pro",
    description: "For creators and businesses that need dynamic codes and analytics.",
    cta: "Start Pro",
    href: "/sign-up?plan=pro",
    highlighted: true,
    features: [
      "Everything in Free",
      "Unlimited dynamic QR codes",
      "Full scan analytics (30/90 day)",
      "Device & location breakdown",
      "CSV export",
      "Bulk generate up to 50 codes",
      "Unlimited brand presets",
      "Folder organisation",
      "Codes keep working if you downgrade",
    ],
  },
  {
    name: "Team",
    monthlyPrice: 29,
    yearlyPrice: 249,
    plan: "team",
    description: "For small businesses and agencies managing multiple people.",
    cta: "Start Team",
    href: "/sign-up?plan=team",
    features: [
      "Everything in Pro",
      "5 team seats",
      "Shared brand kit across team",
      "Folder-level permissions",
      "Bulk generate up to 500 codes",
      "Role-based access (Admin/Editor/Viewer)",
      "Activity log",
    ],
  },
];

export default function PricingPage() {
  const [yearly, setYearly] = useState(false);

  return (
    <div className="py-16 px-4 max-w-5xl mx-auto">
      <div className="text-center mb-12 space-y-4">
        <h1 className="text-4xl font-extrabold">Simple, honest pricing</h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Monthly billing. No annual lock-in required. Your codes keep working even if you change plans.
        </p>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <span className={cn("text-sm font-medium", !yearly && "text-foreground", yearly && "text-muted-foreground")}>
            Monthly
          </span>
          <button
            type="button"
            onClick={() => setYearly(!yearly)}
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full transition-colors",
              yearly ? "bg-primary" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
                yearly ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <span className={cn("text-sm font-medium flex items-center gap-2", yearly && "text-foreground", !yearly && "text-muted-foreground")}>
            Yearly
            <Badge variant="secondary" className="text-xs">Save ~26%</Badge>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={cn(
              "rounded-2xl border p-6 flex flex-col",
              tier.highlighted && "border-primary shadow-lg shadow-primary/10 bg-primary/5"
            )}
          >
            {tier.highlighted && (
              <Badge className="self-start mb-3">Most popular</Badge>
            )}
            <div className="mb-6">
              <h2 className="text-xl font-bold">{tier.name}</h2>
              <div className="mt-3 flex items-baseline gap-1">
                {tier.monthlyPrice === 0 ? (
                  <span className="text-4xl font-extrabold">Free</span>
                ) : (
                  <>
                    <span className="text-4xl font-extrabold">
                      ${yearly ? Math.round(tier.yearlyPrice / 12) : tier.monthlyPrice}
                    </span>
                    <span className="text-muted-foreground text-sm">/mo</span>
                  </>
                )}
              </div>
              {tier.monthlyPrice > 0 && yearly && (
                <p className="text-xs text-muted-foreground mt-1">
                  Billed ${tier.yearlyPrice}/year
                </p>
              )}
              {tier.monthlyPrice > 0 && !yearly && (
                <p className="text-xs text-muted-foreground mt-1">
                  Billed monthly · Cancel anytime
                </p>
              )}
              <p className="text-sm text-muted-foreground mt-3">{tier.description}</p>
            </div>

            <ul className="space-y-2.5 flex-1 mb-8">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <ButtonLink
              href={tier.href}
              variant={tier.highlighted ? "default" : "outline"}
              className="w-full justify-center"
            >
              {tier.cta}
            </ButtonLink>
          </div>
        ))}
      </div>

      {/* The promise */}
      <div className="mt-12 rounded-2xl bg-green-50 border border-green-200 p-6 text-center">
        <h3 className="font-semibold text-green-900 mb-2 text-lg">
          Our no-hostage promise
        </h3>
        <p className="text-sm text-green-800 max-w-2xl mx-auto">
          Static codes are free and live as files — they work forever with no server.
          Dynamic codes on a paid plan continue to redirect to their last saved URL even if you cancel.
          You just need an active plan to <em>change</em> where they go.
          No 14-day traps. No ransom screens. No broken campaigns.
        </p>
      </div>
    </div>
  );
}
