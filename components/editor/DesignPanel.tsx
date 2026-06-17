"use client";

import { HexColorPicker } from "react-colorful";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorStore } from "@/store/editor";
import type { DotType, CornerSquareType, CornerDotType, GradientType } from "@/lib/qr/types";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { LogoUpload } from "./LogoUpload";
import { FramePanel } from "./FramePanel";
import { PresetsPanel } from "./PresetsPanel";

const DOT_TYPES: { value: DotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
  { value: "diamond", label: "Diamond" },
  { value: "star", label: "Star" },
];

const CORNER_SQUARE_TYPES: { value: CornerSquareType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "extra-rounded", label: "Rounded" },
  { value: "dot", label: "Dot" },
];

const CORNER_DOT_TYPES: { value: CornerDotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
];

function ColorSwatch({
  color,
  onClick,
  active,
}: {
  color: string;
  onClick: () => void;
  active: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "w-8 h-8 rounded-full border-2 transition-all",
        active ? "border-primary scale-110 shadow-md" : "border-transparent hover:scale-105"
      )}
      style={{ backgroundColor: color }}
      onClick={onClick}
    />
  );
}

type ColorField =
  | "dotsColor"
  | "dotsGradientFrom"
  | "dotsGradientTo"
  | "cornersSquareColor"
  | "cornersDotColor"
  | "backgroundColor";

export function DesignPanel() {
  const { design, setDesign } = useEditorStore();
  const [activeColorField, setActiveColorField] = useState<ColorField | null>(null);

  const PRESET_COLORS = [
    "#000000", "#ffffff", "#1a1a2e", "#16213e", "#0f3460",
    "#533483", "#e94560", "#f5a623", "#7ed321", "#4a90d9",
  ];

  return (
    <div className="space-y-6 p-4">
      {/* Brand Presets */}
      <PresetsPanel />

      <hr className="border-border" />


      {/* Body / Dot Style */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Dot Style</h3>
        <Select
          value={design.dotsType}
          onValueChange={(v) => setDesign({ dotsType: v as DotType })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DOT_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Label className="text-xs text-muted-foreground">Dot Color</Label>
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <ColorSwatch
              key={c}
              color={c}
              active={design.dotsColor === c}
              onClick={() => setDesign({ dotsColor: c })}
            />
          ))}
          <ColorSwatch
            color={design.dotsColor}
            active={activeColorField === "dotsColor"}
            onClick={() =>
              setActiveColorField(
                activeColorField === "dotsColor" ? null : "dotsColor"
              )
            }
          />
        </div>
        {activeColorField === "dotsColor" && (
          <HexColorPicker
            color={design.dotsColor}
            onChange={(c) => setDesign({ dotsColor: c })}
          />
        )}

        {/* Gradient toggle */}
        <div className="flex items-center gap-3 pt-1">
          <Switch
            id="dots-gradient"
            checked={!!design.dotsGradient}
            onCheckedChange={(on) => {
              if (on) {
                setDesign({
                  dotsGradient: {
                    type: "linear",
                    rotation: 0,
                    colorStops: [
                      { offset: 0, color: design.dotsColor },
                      { offset: 1, color: "#6366f1" },
                    ],
                  },
                });
              } else {
                setDesign({ dotsGradient: undefined });
              }
            }}
          />
          <Label htmlFor="dots-gradient" className="text-sm">Gradient</Label>
        </div>

        {design.dotsGradient && (
          <div className="space-y-3 rounded-lg border p-3">
            {/* Gradient type */}
            <div className="flex gap-2">
              {(["linear", "radial"] as GradientType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    if (!design.dotsGradient) return;
                    setDesign({
                      dotsGradient: { ...design.dotsGradient, type: t },
                    });
                  }}
                  className={cn(
                    "flex-1 text-xs py-1.5 rounded-md border transition-colors",
                    design.dotsGradient?.type === t
                      ? "border-primary bg-primary/10 text-primary font-medium"
                      : "border-border hover:bg-muted"
                  )}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {/* Start colour */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Start colour</Label>
              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  className="w-7 h-7 rounded-full border-2 border-primary shadow"
                  style={{ backgroundColor: design.dotsGradient.colorStops[0]?.color ?? "#000" }}
                  onClick={() =>
                    setActiveColorField(
                      activeColorField === "dotsGradientFrom" ? null : "dotsGradientFrom"
                    )
                  }
                />
                <span className="text-xs font-mono text-muted-foreground">
                  {design.dotsGradient.colorStops[0]?.color ?? "#000000"}
                </span>
              </div>
              {activeColorField === "dotsGradientFrom" && (
                <HexColorPicker
                  color={design.dotsGradient.colorStops[0]?.color ?? "#000"}
                  onChange={(c) =>
                    setDesign({
                      dotsGradient: {
                        ...design.dotsGradient!,
                        colorStops: [
                          { offset: 0, color: c },
                          design.dotsGradient!.colorStops[1] ?? { offset: 1, color: "#6366f1" },
                        ],
                      },
                    })
                  }
                />
              )}
            </div>

            {/* End colour */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">End colour</Label>
              <div className="flex gap-2 items-center">
                <button
                  type="button"
                  className="w-7 h-7 rounded-full border-2 border-primary shadow"
                  style={{ backgroundColor: design.dotsGradient.colorStops[1]?.color ?? "#6366f1" }}
                  onClick={() =>
                    setActiveColorField(
                      activeColorField === "dotsGradientTo" ? null : "dotsGradientTo"
                    )
                  }
                />
                <span className="text-xs font-mono text-muted-foreground">
                  {design.dotsGradient.colorStops[1]?.color ?? "#6366f1"}
                </span>
              </div>
              {activeColorField === "dotsGradientTo" && (
                <HexColorPicker
                  color={design.dotsGradient.colorStops[1]?.color ?? "#6366f1"}
                  onChange={(c) =>
                    setDesign({
                      dotsGradient: {
                        ...design.dotsGradient!,
                        colorStops: [
                          design.dotsGradient!.colorStops[0] ?? { offset: 0, color: "#000" },
                          { offset: 1, color: c },
                        ],
                      },
                    })
                  }
                />
              )}
            </div>

            {/* Rotation (linear only) */}
            {design.dotsGradient.type === "linear" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">Rotation</Label>
                  <span className="text-xs text-muted-foreground">{design.dotsGradient.rotation ?? 0}°</span>
                </div>
                <Slider
                  min={0}
                  max={360}
                  step={15}
                  value={[design.dotsGradient.rotation ?? 0]}
                  onValueChange={(vals) =>
                    setDesign({
                      dotsGradient: {
                        ...design.dotsGradient!,
                        rotation: Array.isArray(vals) ? (vals[0] ?? 0) : vals,
                      },
                    })
                  }
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Eye Frame Style */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Eye Frame Style</h3>
        <Select
          value={design.cornersSquareType}
          onValueChange={(v) => setDesign({ cornersSquareType: v as CornerSquareType })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CORNER_SQUARE_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <ColorSwatch
              key={c}
              color={c}
              active={design.cornersSquareColor === c}
              onClick={() => setDesign({ cornersSquareColor: c })}
            />
          ))}
          <ColorSwatch
            color={design.cornersSquareColor}
            active={activeColorField === "cornersSquareColor"}
            onClick={() =>
              setActiveColorField(
                activeColorField === "cornersSquareColor" ? null : "cornersSquareColor"
              )
            }
          />
        </div>
        {activeColorField === "cornersSquareColor" && (
          <HexColorPicker
            color={design.cornersSquareColor}
            onChange={(c) => setDesign({ cornersSquareColor: c })}
          />
        )}
      </section>

      {/* Eye Ball Style */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Eye Ball Style</h3>
        <Select
          value={design.cornersDotType}
          onValueChange={(v) => setDesign({ cornersDotType: v as CornerDotType })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CORNER_DOT_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex gap-2 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <ColorSwatch
              key={c}
              color={c}
              active={design.cornersDotColor === c}
              onClick={() => setDesign({ cornersDotColor: c })}
            />
          ))}
          <ColorSwatch
            color={design.cornersDotColor}
            active={activeColorField === "cornersDotColor"}
            onClick={() =>
              setActiveColorField(
                activeColorField === "cornersDotColor" ? null : "cornersDotColor"
              )
            }
          />
        </div>
        {activeColorField === "cornersDotColor" && (
          <HexColorPicker
            color={design.cornersDotColor}
            onChange={(c) => setDesign({ cornersDotColor: c })}
          />
        )}
      </section>

      {/* Background */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Background</h3>
        <div className="flex items-center gap-3">
          <Switch
            id="transparent-bg"
            checked={design.backgroundTransparent}
            onCheckedChange={(v) => setDesign({ backgroundTransparent: v })}
          />
          <Label htmlFor="transparent-bg" className="text-sm">Transparent</Label>
        </div>
        {!design.backgroundTransparent && (
          <>
            <div className="flex gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <ColorSwatch
                  key={c}
                  color={c}
                  active={design.backgroundColor === c}
                  onClick={() => setDesign({ backgroundColor: c })}
                />
              ))}
              <ColorSwatch
                color={design.backgroundColor}
                active={activeColorField === "backgroundColor"}
                onClick={() =>
                  setActiveColorField(
                    activeColorField === "backgroundColor" ? null : "backgroundColor"
                  )
                }
              />
            </div>
            {activeColorField === "backgroundColor" && (
              <HexColorPicker
                color={design.backgroundColor}
                onChange={(c) => setDesign({ backgroundColor: c })}
              />
            )}
          </>
        )}
      </section>

      {/* Quiet Zone / Margin */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Quiet Zone</h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-8 text-right">{design.margin}</span>
          <Slider
            min={0}
            max={50}
            step={2}
            value={[design.margin]}
            onValueChange={(vals) => setDesign({ margin: Array.isArray(vals) ? (vals[0] ?? 10) : vals })}
            className="flex-1"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          White space border around the code. Minimum 4 recommended for reliable scanning.
        </p>
      </section>

      {/* Logo */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Logo</h3>
        <LogoUpload />
      </section>

      {/* Frame / CTA */}
      <FramePanel />
    </div>
  );
}
