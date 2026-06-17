"use client";

import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { buildQrOptions } from "@/components/editor/QrPreview";
import type { QrDesignConfig } from "@/lib/qr/types";
import { QrCode } from "lucide-react";

interface Props {
  content: string;       // the encoded QR data string
  designConfig: unknown; // JSON from DB — cast to QrDesignConfig
}

export function QrCardPreview({ content, designConfig }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const design = (designConfig ?? {}) as QrDesignConfig;
    const options = buildQrOptions(
      content || "https://dotstamp.io",
      { ...design, logoUrl: undefined, frame: undefined } as QrDesignConfig,
      120
    );

    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(options);
      qrRef.current.append(containerRef.current);
    } else {
      qrRef.current.update(options);
    }
  }, [content, designConfig]);

  return (
    <div
      ref={containerRef}
      className="flex items-center justify-center pointer-events-none"
      style={{ width: 120, height: 120 }}
    />
  );
}
