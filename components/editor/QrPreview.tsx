"use client";

import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { useEditorStore } from "@/store/editor";
import { encodeContent } from "@/lib/qr/content";
import type { QrDesignConfig } from "@/lib/qr/types";

function buildQrOptions(content: string, design: QrDesignConfig) {
  return {
    width: 300,
    height: 300,
    data: content || "https://qrmaker.io",
    margin: design.margin,
    dotsOptions: {
      type: design.dotsType as "square",
      color: design.dotsColor,
      gradient: design.dotsGradient
        ? {
            type: design.dotsGradient.type,
            rotation: design.dotsGradient.rotation ?? 0,
            colorStops: design.dotsGradient.colorStops,
          }
        : undefined,
    },
    cornersSquareOptions: {
      type: design.cornersSquareType as "square",
      color: design.cornersSquareColor,
    },
    cornersDotOptions: {
      type: design.cornersDotType as "square",
      color: design.cornersDotColor,
    },
    backgroundOptions: {
      color: design.backgroundTransparent ? "transparent" : design.backgroundColor,
    },
    image: design.logoUrl ?? undefined,
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: design.logoSize ?? 0.3,
      margin: design.logoMargin ?? 5,
      crossOrigin: "anonymous",
    },
    qrOptions: {
      errorCorrectionLevel: "Q" as const,
    },
  };
}

export function QrPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);
  const { content, design } = useEditorStore();

  const encodedContent = encodeContent(content);

  useEffect(() => {
    if (!containerRef.current) return;

    const options = buildQrOptions(encodedContent, design);

    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(options);
      qrRef.current.append(containerRef.current);
    } else {
      qrRef.current.update(options);
    }
  }, [encodedContent, design]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={containerRef}
        className="rounded-2xl overflow-hidden shadow-lg bg-white p-4"
        style={{ width: 300, height: 300 }}
      />
      <p className="text-xs text-muted-foreground">Live preview</p>
    </div>
  );
}

export { buildQrOptions };
