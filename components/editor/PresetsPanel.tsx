"use client";

import { useEffect, useState } from "react";
import { useEditorStore } from "@/store/editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Save, Trash2, CheckCircle2 } from "lucide-react";
import type { QrDesignConfig } from "@/lib/qr/types";

interface Preset {
  id: string;
  name: string;
  config: unknown;
  orgId: string | null;
}

export function PresetsPanel() {
  const { design, setDesign } = useEditorStore();
  const [presets, setPresets] = useState<Preset[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);

  useEffect(() => {
    fetchPresets();
  }, []);

  async function fetchPresets() {
    setLoading(true);
    try {
      const res = await fetch("/api/presets");
      if (res.ok) {
        const data = await res.json() as { presets: Preset[] };
        setPresets(data.presets);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), config: design }),
      });
      const data = await res.json() as { preset?: Preset; error?: string; upgradeRequired?: boolean };
      if (!res.ok) {
        if (data.upgradeRequired) {
          toast.error("Free plan allows 1 preset. Upgrade to Pro for unlimited.");
        } else {
          toast.error(data.error ?? "Failed to save preset");
        }
        return;
      }
      if (data.preset) {
        setPresets((prev) => [data.preset!, ...prev]);
      }
      setNewName("");
      setShowSaveForm(false);
      toast.success(`Preset "${newName.trim()}" saved`);
    } catch {
      toast.error("Failed to save preset");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/presets/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPresets((prev) => prev.filter((p) => p.id !== id));
        if (loadedId === id) setLoadedId(null);
        toast.success(`Preset "${name}" deleted`);
      } else {
        toast.error("Failed to delete preset");
      }
    } finally {
      setDeletingId(null);
    }
  }

  function handleLoad(preset: Preset) {
    const config = preset.config as Partial<QrDesignConfig>;
    // Merge into current design — preserve width/margin as output settings
    setDesign({
      ...config,
      width: design.width,
      margin: design.margin,
    });
    setLoadedId(preset.id);
    toast.success(`Preset "${preset.name}" loaded`);
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Brand Presets</h3>
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs gap-1.5"
          onClick={() => setShowSaveForm((v) => !v)}
        >
          <Save className="h-3 w-3" />
          Save current
        </Button>
      </div>

      {/* Save form */}
      {showSaveForm && (
        <div className="rounded-lg border p-3 space-y-2 bg-muted/40">
          <Label className="text-xs">Preset name</Label>
          <div className="flex gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Starbucks Green"
              className="h-8 text-sm"
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              autoFocus
            />
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saving || !newName.trim()}
              className="h-8 shrink-0"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Save"}
            </Button>
          </div>
        </div>
      )}

      {/* Preset list */}
      {loading ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      ) : presets.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          No presets yet. Save your current design to reuse it quickly.
        </p>
      ) : (
        <ul className="space-y-2">
          {presets.map((preset) => {
            const config = preset.config as Partial<QrDesignConfig>;
            const dotsColor = config.dotsColor ?? "#000000";
            const bgColor = config.backgroundTransparent ? "transparent" : (config.backgroundColor ?? "#ffffff");
            const isLoaded = loadedId === preset.id;

            return (
              <li
                key={preset.id}
                className="flex items-center gap-3 rounded-lg border px-3 py-2 hover:bg-muted/50 transition-colors"
              >
                {/* Color swatch */}
                <div
                  className="w-8 h-8 rounded-md border shrink-0 flex items-center justify-center"
                  style={{ backgroundColor: bgColor }}
                >
                  <div
                    className="w-4 h-4 rounded-sm"
                    style={{ backgroundColor: dotsColor }}
                  />
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{preset.name}</p>
                  {preset.orgId && (
                    <p className="text-xs text-muted-foreground">Shared</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="sm"
                    variant={isLoaded ? "default" : "outline"}
                    className="h-7 text-xs gap-1"
                    onClick={() => handleLoad(preset)}
                  >
                    {isLoaded ? (
                      <><CheckCircle2 className="h-3 w-3" /> Loaded</>
                    ) : (
                      "Load"
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                    disabled={deletingId === preset.id}
                    onClick={() => handleDelete(preset.id, preset.name)}
                  >
                    {deletingId === preset.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
