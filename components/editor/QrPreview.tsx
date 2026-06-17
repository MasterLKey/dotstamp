"use client";

import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { useEditorStore } from "@/store/editor";
import { encodeContent, getRedirectUrl } from "@/lib/qr/content";
import type { QrDesignConfig } from "@/lib/qr/types";

function buildQrOptions(content: string, design: QrDesignConfig, size = 300) {
  return {
    width: size,
    height: size,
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
  const { content, design, isDynamic, destinationUrl } = useEditorStore();

  // Dynamic codes encode the redirect URL, not the destination directly.
  // Use a placeholder shortcode in the editor preview — the real one is generated on save.
  const encodedContent = isDynamic
    ? getRedirectUrl("preview")
    : encodeContent(content);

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

  const frame = design.frame;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="rounded-2xl overflow-hidden shadow-lg" style={{ lineHeight: 0 }}>
        {frame && frame.position === "top" && (
          <div
            className="flex items-center justify-center px-3"
            style={{
              backgroundColor: frame.backgroundColor,
              color: frame.color,
              fontFamily: frame.fontFamily,
              fontSize: frame.fontSize,
              fontWeight: 600,
              height: 48,
              width: 300,
            }}
          >
            {frame.text || "Scan me"}
          </div>
        )}
        <div
          ref={containerRef}
          style={{ width: 300, height: 300 }}
        />
        {frame && frame.position === "bottom" && (
          <div
            className="flex items-center justify-center px-3"
            style={{
              backgroundColor: frame.backgroundColor,
              color: frame.color,
              fontFamily: frame.fontFamily,
              fontSize: frame.fontSize,
              fontWeight: 600,
              height: 48,
              width: 300,
            }}
          >
            {frame.text || "Scan me"}
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {isDynamic ? "Preview — encodes your redirect URL" : "Live preview"}
      </p>
      {isDynamic && destinationUrl && (
        <p className="text-xs text-muted-foreground">
          → <span className="font-mono">{destinationUrl}</span>
        </p>
      )}
    </div>
  );
}

export { buildQrOptions };
