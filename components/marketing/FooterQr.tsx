"use client";

import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";

export function FooterQr() {
  const containerRef = useRef<HTMLDivElement>(null);
  const qrRef = useRef<QRCodeStyling | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const options: ConstructorParameters<typeof QRCodeStyling>[0] = {
      width: 80,
      height: 80,
      data: "https://dotstamp.io",
      qrOptions: { errorCorrectionLevel: "M" },
      dotsOptions: {
        type: "rounded",
        gradient: {
          type: "linear",
          rotation: 45,
          colorStops: [
            { offset: 0, color: "#4F46E5" },
            { offset: 1, color: "#7C3AED" },
          ],
        },
      },
      cornersSquareOptions: { type: "extra-rounded", color: "#4F46E5" },
      cornersDotOptions: { type: "dot", color: "#7C3AED" },
      backgroundOptions: { color: "transparent" },
    };

    if (!qrRef.current) {
      qrRef.current = new QRCodeStyling(options);
      qrRef.current.append(containerRef.current);
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        ref={containerRef}
        className="rounded-lg overflow-hidden"
        style={{ width: 80, height: 80 }}
      />
      <p className="text-xs text-muted-foreground/60 tracking-wide">scan me</p>
    </div>
  );
}
