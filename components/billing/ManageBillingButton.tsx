"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import type { Plan } from "@/lib/stripe";

export function ManageBillingButton({ plan }: { plan: Plan }) {
  const [loading, setLoading] = useState(false);

  if (plan === "free") {
    return <ButtonLink href="/pricing" size="sm">Upgrade Plan</ButtonLink>;
  }

  async function handlePortal() {
    setLoading(true);
    const res = await fetch("/api/portal", { method: "POST" });
    const { url } = await res.json();
    window.location.href = url;
  }

  return (
    <Button size="sm" variant="outline" onClick={handlePortal} disabled={loading}>
      {loading ? "Opening…" : "Manage Billing"}
    </Button>
  );
}
