"use client";

import { useRef, useState } from "react";
import QRCodeStyling from "qr-code-styling";
import { useEditorStore } from "@/store/editor";
import { encodeContent } from "@/lib/qr/content";
import { buildQrOptions } from "./QrPreview";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Download, Save } from "lucide-react";
import { toast } from "sonner";

type FileExt = "png" | "svg" | "jpeg";

export function DownloadPanel() {
  const { content, design, name, isDynamic, destinationUrl, setDesign } = useEditorStore();
  const [format, setFormat] = useState<FileExt>("png");
  const [saving, setSaving] = useState(false);

  const encodedContent = encodeContent(content);

  async function handleDownload() {
    const options = buildQrOptions(encodedContent, { ...design, width: design.width });
    const qr = new QRCodeStyling(options);
    await qr.download({ name: name || "qr-code", extension: format });
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          content: JSON.stringify(content),
          designConfig: design,
          isDynamic,
          destinationUrl: isDynamic ? destinationUrl : undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Save failed");
      }

      toast.success("QR code saved to your dashboard");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 p-4">
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Export Size</h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-20">{design.width}px</span>
          <Slider
            min={500}
            max={3000}
            step={100}
            value={[design.width]}
            onValueChange={(vals) => setDesign({ width: Array.isArray(vals) ? (vals[0] ?? 1000) : vals })}
            className="flex-1"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Format</h3>
        <div className="flex gap-2">
          {(["png", "svg", "jpeg"] as FileExt[]).map((f) => (
            <Button
              key={f}
              size="sm"
              variant={format === f ? "default" : "outline"}
              onClick={() => setFormat(f)}
            >
              {f.toUpperCase()}
            </Button>
          ))}
        </div>
        {format === "png" && (
          <p className="text-xs text-muted-foreground">
            Best for most uses. Supports transparency.
          </p>
        )}
        {format === "svg" && (
          <p className="text-xs text-muted-foreground">
            Vector format — scales to any size without quality loss. Great for print.
          </p>
        )}
      </section>

      <div className="flex flex-col gap-3">
        <Button onClick={handleDownload} className="w-full gap-2">
          <Download className="h-4 w-4" />
          Download {format.toUpperCase()}
        </Button>
        <Button
          onClick={handleSave}
          variant="outline"
          disabled={saving}
          className="w-full gap-2"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving…" : "Save to Dashboard"}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        All downloads are free, watermark-free, and high resolution.
      </p>
    </div>
  );
}
