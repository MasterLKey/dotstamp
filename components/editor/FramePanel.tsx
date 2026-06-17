"use client";

import { useEditorStore } from "@/store/editor";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { HexColorPicker } from "react-colorful";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const GOOGLE_FONTS: string[] = [
  "Inter",
  "Roboto",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Poppins",
  "Raleway",
  "Playfair Display",
  "Merriweather",
  "Source Sans 3",
];

const DEFAULT_FRAME = {
  text: "Scan me",
  fontFamily: "Inter",
  fontSize: 18,
  color: "#ffffff",
  backgroundColor: "#000000",
  position: "bottom" as const,
};

type FrameColorField = "frameText" | "frameBg";

export function FramePanel() {
  const { design, setDesign } = useEditorStore();
  const [activeColor, setActiveColor] = useState<FrameColorField | null>(null);

  const frame = design.frame;
  const isOn = !!frame;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Frame &amp; CTA Text</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add a label below or above your QR code.
          </p>
        </div>
        <Switch
          checked={isOn}
          onCheckedChange={(on) => {
            setDesign({ frame: on ? DEFAULT_FRAME : undefined });
            setActiveColor(null);
          }}
        />
      </div>

      {frame && (
        <div className="space-y-4 rounded-lg border p-3">
          {/* Text */}
          <div className="space-y-1.5">
            <Label className="text-xs">Label Text</Label>
            <Input
              value={frame.text}
              onChange={(e) => setDesign({ frame: { ...frame, text: e.target.value } })}
              placeholder="Scan to order"
              maxLength={60}
            />
          </div>

          {/* Position */}
          <div className="space-y-1.5">
            <Label className="text-xs">Position</Label>
            <div className="flex gap-2">
              {(["top", "bottom"] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setDesign({ frame: { ...frame, position: pos } })}
                  className={cn(
                    "flex-1 text-xs py-1.5 rounded-md border transition-colors",
                    frame.position === pos
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {pos.charAt(0).toUpperCase() + pos.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Font */}
          <div className="space-y-1.5">
            <Label className="text-xs">Font</Label>
            <Select
              value={frame.fontFamily}
              onValueChange={(v) => setDesign({ frame: { ...frame, fontFamily: v ?? frame.fontFamily } })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GOOGLE_FONTS.map((f) => (
                  <SelectItem key={f} value={f} style={{ fontFamily: f }}>
                    {f}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Font size */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Font Size</Label>
              <span className="text-xs text-muted-foreground">{frame.fontSize}px</span>
            </div>
            <Slider
              min={10}
              max={32}
              step={1}
              value={[frame.fontSize]}
              onValueChange={(vals) =>
                setDesign({ frame: { ...frame, fontSize: Array.isArray(vals) ? (vals[0] ?? 18) : vals } })
              }
            />
          </div>

          {/* Text colour */}
          <div className="space-y-1.5">
            <Label className="text-xs">Text Colour</Label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="w-7 h-7 rounded-full border-2 border-primary shadow"
                style={{ backgroundColor: frame.color }}
                onClick={() => setActiveColor(activeColor === "frameText" ? null : "frameText")}
              />
              <span className="text-xs font-mono text-muted-foreground">{frame.color}</span>
            </div>
            {activeColor === "frameText" && (
              <HexColorPicker
                color={frame.color}
                onChange={(c) => setDesign({ frame: { ...frame, color: c } })}
              />
            )}
          </div>

          {/* Background colour */}
          <div className="space-y-1.5">
            <Label className="text-xs">Frame Background</Label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="w-7 h-7 rounded-full border-2 border-primary shadow"
                style={{ backgroundColor: frame.backgroundColor }}
                onClick={() => setActiveColor(activeColor === "frameBg" ? null : "frameBg")}
              />
              <span className="text-xs font-mono text-muted-foreground">{frame.backgroundColor}</span>
            </div>
            {activeColor === "frameBg" && (
              <HexColorPicker
                color={frame.backgroundColor}
                onChange={(c) => setDesign({ frame: { ...frame, backgroundColor: c } })}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
