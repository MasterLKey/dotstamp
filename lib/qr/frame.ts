import QRCodeStyling from "qr-code-styling";
import type { QrDesignConfig } from "./types";
import { buildQrOptions } from "@/components/editor/QrPreview";

export interface FrameConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  backgroundColor: string;
  position: "bottom" | "top";
}

// Frame bar height as a fraction of QR width
const FRAME_RATIO = 0.16;

/**
 * Renders a QR code optionally composited with a CTA frame.
 * Returns a PNG data URL suitable for display or download.
 */
export async function composeQrWithFrame(
  encodedContent: string,
  design: QrDesignConfig,
  frame: FrameConfig | undefined,
  outputWidth: number
): Promise<string> {
  const frameHeight = frame ? Math.round(outputWidth * FRAME_RATIO) : 0;
  const totalHeight = outputWidth + frameHeight;

  // Render QR to PNG blob via qr-code-styling
  const options = buildQrOptions(encodedContent, design, outputWidth);
  const qr = new QRCodeStyling(options);
  const qrRaw = await qr.getRawData("png");
  if (!qrRaw) throw new Error("Failed to render QR");
  // getRawData returns Blob in browsers; cast to avoid Node Buffer type mismatch
  const qrBlob = qrRaw instanceof Blob ? qrRaw : new Blob([qrRaw as unknown as BlobPart], { type: "image/png" });

  const qrUrl = URL.createObjectURL(qrBlob);
  const qrImg = await loadImage(qrUrl);
  URL.revokeObjectURL(qrUrl);

  // Build composite canvas
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d")!;

  // Base fill
  ctx.fillStyle = design.backgroundTransparent ? "rgba(0,0,0,0)" : design.backgroundColor;
  ctx.fillRect(0, 0, outputWidth, totalHeight);

  if (frame && frame.position === "top") {
    drawFrameBar(ctx, frame, outputWidth, frameHeight, 0);
    ctx.drawImage(qrImg, 0, frameHeight, outputWidth, outputWidth);
  } else {
    ctx.drawImage(qrImg, 0, 0, outputWidth, outputWidth);
    if (frame) {
      drawFrameBar(ctx, frame, outputWidth, frameHeight, outputWidth);
    }
  }

  return canvas.toDataURL("image/png");
}

function drawFrameBar(
  ctx: CanvasRenderingContext2D,
  frame: FrameConfig,
  width: number,
  height: number,
  yOffset: number
) {
  ctx.fillStyle = frame.backgroundColor;
  ctx.fillRect(0, yOffset, width, height);

  ctx.font = `600 ${frame.fontSize}px "${frame.fontFamily}", system-ui, sans-serif`;
  ctx.fillStyle = frame.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Clamp text to fit — scale font down if needed
  const maxWidth = width * 0.88;
  let fSize = frame.fontSize;
  ctx.font = `600 ${fSize}px "${frame.fontFamily}", system-ui, sans-serif`;
  while (ctx.measureText(frame.text).width > maxWidth && fSize > 8) {
    fSize -= 1;
    ctx.font = `600 ${fSize}px "${frame.fontFamily}", system-ui, sans-serif`;
  }

  ctx.fillText(frame.text, width / 2, yOffset + height / 2, maxWidth);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}
