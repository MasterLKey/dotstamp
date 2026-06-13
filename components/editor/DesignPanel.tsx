"use client";

import { HexColorPicker } from "react-colorful";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEditorStore } from "@/store/editor";
import type { DotType, CornerSquareType, CornerDotType } from "@/lib/qr/types";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { LogoUpload } from "./LogoUpload";

const DOT_TYPES: { value: DotType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dots", label: "Dots" },
  { value: "rounded", label: "Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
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

type ColorField = "dotsColor" | "cornersSquareColor" | "cornersDotColor" | "backgroundColor";

export function DesignPanel() {
  const { design, setDesign } = useEditorStore();
  const [activeColorField, setActiveColorField] = useState<ColorField | null>(null);

  const PRESET_COLORS = [
    "#000000", "#ffffff", "#1a1a2e", "#16213e", "#0f3460",
    "#533483", "#e94560", "#f5a623", "#7ed321", "#4a90d9",
  ];

  return (
    <div className="space-y-6 p-4">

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

      {/* Logo */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Logo</h3>
        <LogoUpload />
      </section>
    </div>
  );
}
