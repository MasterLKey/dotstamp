"use client";

import { useRef, useState } from "react";
import { useEditorStore } from "@/store/editor";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { X, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

export function LogoUpload() {
  const { design, setDesign } = useEditorStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      // Ask the API for a presigned URL (or a fallback signal)
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? "Upload failed");
      }

      const data = await res.json() as { localFallback?: boolean; uploadUrl?: string; key?: string };

      if (data.localFallback) {
        // R2 not configured — use a local object URL (works in this browser session only)
        const localUrl = URL.createObjectURL(file);
        setDesign({ logoUrl: localUrl });
        toast.info("Logo loaded locally. Configure R2 for persistent storage.");
        return;
      }

      if (!data.uploadUrl || !data.key) {
        throw new Error("Invalid upload response");
      }

      // Upload directly to R2
      const putRes = await fetch(data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(`R2 upload failed (${putRes.status})`);
      }

      // Build the public URL
      const publicUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${data.key}`;
      setDesign({ logoUrl: publicUrl });
      toast.success("Logo uploaded");
    } catch (e) {
      console.error("[LogoUpload]", e);
      toast.error(e instanceof Error ? e.message : "Logo upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      {design.logoUrl ? (
        <div className="flex items-center gap-3">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden border bg-muted">
            <Image src={design.logoUrl} alt="Logo" fill className="object-contain p-1" />
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDesign({ logoUrl: undefined })}
          >
            <X className="h-4 w-4 mr-1" /> Remove
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Upload className="h-4 w-4 mr-2" />
          )}
          {uploading ? "Uploading…" : "Upload Logo"}
        </Button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {design.logoUrl && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Logo Size</Label>
              <span className="text-xs text-muted-foreground">{Math.round((design.logoSize ?? 0.3) * 100)}%</span>
            </div>
            <Slider
              min={10}
              max={40}
              step={1}
              value={[Math.round((design.logoSize ?? 0.3) * 100)]}
              onValueChange={(vals) => setDesign({ logoSize: (Array.isArray(vals) ? (vals[0] ?? 30) : vals) / 100 })}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Logo Padding</Label>
              <span className="text-xs text-muted-foreground">{design.logoMargin ?? 5}px</span>
            </div>
            <Slider
              min={0}
              max={20}
              step={1}
              value={[design.logoMargin ?? 5]}
              onValueChange={(vals) => setDesign({ logoMargin: Array.isArray(vals) ? (vals[0] ?? 5) : vals })}
            />
            <p className="text-xs text-muted-foreground">Space between logo and surrounding dots.</p>
          </div>
        </div>
      )}
    </div>
  );
}
