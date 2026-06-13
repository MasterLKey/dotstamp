"use client";

import { useRef, useState } from "react";
import { useEditorStore } from "@/store/editor";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { X, Upload } from "lucide-react";
import Image from "next/image";

export function LogoUpload() {
  const { design, setDesign } = useEditorStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      // Get presigned URL from our API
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
        const err = await res.json();
        throw new Error(err.error ?? "Upload failed");
      }

      const { uploadUrl, key } = await res.json();

      // Upload directly to R2
      await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      // Build the public URL
      const publicUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL}/${key}`;
      setDesign({ logoUrl: publicUrl });
    } catch (e) {
      console.error(e);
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
          <Upload className="h-4 w-4 mr-2" />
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
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Logo Size</Label>
          <Slider
            min={10}
            max={40}
            step={1}
            value={[Math.round((design.logoSize ?? 0.3) * 100)]}
            onValueChange={(vals) => setDesign({ logoSize: (Array.isArray(vals) ? (vals[0] ?? 30) : vals) / 100 })}
          />
        </div>
      )}
    </div>
  );
}
