"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FolderOpen, Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface Folder { id: string; name: string }

interface Props {
  qrId: string;
  currentFolderId: string | null;
  folders: Folder[];
}

export function MoveFolderSelect({ qrId, currentFolderId, folders }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const value = currentFolderId ?? "none";

  async function handleChange(newValue: string | null) {
    if (newValue === null) return;
    setSaving(true);
    try {
      const folderId = newValue === "none" ? null : newValue;
      const res = await fetch(`/api/qr/${qrId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      });
      if (!res.ok) { toast.error("Failed to move"); return; }
      const folderName = folders.find((f) => f.id === folderId)?.name;
      toast.success(folderId ? `Moved to "${folderName}"` : "Removed from folder");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex justify-between items-center gap-2">
      <span className="text-muted-foreground text-sm">Folder</span>
      <div className="flex items-center gap-2">
        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
        <Select value={value} onValueChange={handleChange} disabled={saving}>
          <SelectTrigger className="h-8 text-xs w-40">
            <FolderOpen className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No folder</SelectItem>
            {folders.map((f) => (
              <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
