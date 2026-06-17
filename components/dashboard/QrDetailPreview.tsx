"use client";

import { useEffect, useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";
import { buildQrOptions } from "@/components/editor/QrPreview";
import { getRedirectUrl } from "@/lib/qr/content";
import type { QrDesignConfig } from "@/lib/qr/types";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface Props {
  content: string;
  designConfig: unknown;
  name: string;
  shortCode?: string | null; // present for dynamic codes
}

type Fmt = "png" | "svg" | "jpeg";

export function QrDetailPreview({ content, designConfig, name, shortCode }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const [fmt, setFmt] = useState<Fmt>("png");

  const design = (designConfig ?? {}) as QrDesignConfig;
  // Dynamic codes encode the redirect URL; static codes encode the content directly
  const qrData = shortCode ? getRedirectUrl(shortCode) : (content || "https://qrmaker.io");

  useEffect(() => {
    if (!containerRef.current) return;
    const options = buildQrOptions(qrData, design);
    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(options);
      qrRef.current.append(containerRef.current);
    } else {
      qrRef.current.update(options);
    }
  }, [qrData, design]);

  async function handleDownload() {
    if (!qrRef.current) return;
    await qrRef.current.download({ name: name || "qr-code", extension: fmt });
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={containerRef}
        className="rounded-2xl overflow-hidden shadow-lg"
        style={{ width: 300, height: 300 }}
      />

      <div className="flex items-center gap-2">
        {(["png", "svg", "jpeg"] as Fmt[]).map((f) => (
          <button
            key={f}
            onClick={() => setFmt(f)}
            className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
              fmt === f
                ? "border-primary bg-primary/10 text-primary font-medium"
                : "border-border hover:bg-muted"
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
        <Button size="sm" onClick={handleDownload} className="gap-2 ml-2">
          <Download className="h-3.5 w-3.5" />
          Download
        </Button>
      </div>
    </div>
  );
}
