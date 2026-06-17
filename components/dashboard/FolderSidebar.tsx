"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { FolderOpen, Folder, Plus, Pencil, Trash2, Check, X, Loader2, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

interface FolderRow {
  id: string;
  name: string;
}

interface Props {
  initialFolders: FolderRow[];
  qrCountByFolder: Record<string, number>; // folderId → count; "" = uncategorised
  totalCount: number;
}

export function FolderSidebar({ initialFolders, qrCountByFolder, totalCount }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeFolder = searchParams.get("folder"); // null = "All"

  const [folders, setFolders] = useState<FolderRow[]>(initialFolders);
  const [creatingName, setCreatingName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [savingNew, setSavingNew] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [savingEditId, setSavingEditId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function navigate(folderId: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (folderId) {
      params.set("folder", folderId);
    } else {
      params.delete("folder");
    }
    router.push(`/dashboard?${params.toString()}`);
  }

  async function handleCreate() {
    if (!creatingName.trim()) return;
    setSavingNew(true);
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: creatingName.trim() }),
      });
      const data = await res.json() as { folder?: FolderRow; error?: string };
      if (!res.ok) { toast.error(data.error ?? "Failed to create folder"); return; }
      setFolders((prev) => [...prev, data.folder!].sort((a, b) => a.name.localeCompare(b.name)));
      setCreatingName("");
      setIsCreating(false);
      toast.success(`Folder "${data.folder!.name}" created`);
    } finally {
      setSavingNew(false);
    }
  }

  async function handleRename(id: string) {
    if (!editingName.trim()) return;
    setSavingEditId(id);
    try {
      const res = await fetch(`/api/folders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingName.trim() }),
      });
      const data = await res.json() as { folder?: FolderRow; error?: string };
      if (!res.ok) { toast.error(data.error ?? "Failed to rename"); return; }
      setFolders((prev) =>
        prev.map((f) => (f.id === id ? { ...f, name: data.folder!.name } : f))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      setEditingId(null);
    } finally {
      setSavingEditId(null);
    }
  }

  async function handleDelete(id: string, name: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/folders/${id}`, { method: "DELETE" });
      if (!res.ok) { toast.error("Failed to delete folder"); return; }
      setFolders((prev) => prev.filter((f) => f.id !== id));
      if (activeFolder === id) navigate(null);
      toast.success(`Folder "${name}" deleted — codes moved to All`);
    } finally {
      setDeletingId(null);
    }
  }

  const uncategorisedCount = qrCountByFolder[""] ?? 0;

  return (
    <nav className="space-y-0.5">
      {/* All codes */}
      <button
        onClick={() => navigate(null)}
        className={cn(
          "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
          !activeFolder
            ? "bg-primary/10 text-primary font-medium"
            : "hover:bg-muted text-muted-foreground hover:text-foreground"
        )}
      >
        <LayoutGrid className="h-4 w-4 shrink-0" />
        <span className="flex-1">All codes</span>
        <span className="text-xs text-muted-foreground">{totalCount}</span>
      </button>

      {/* Uncategorised */}
      {uncategorisedCount > 0 && (
        <button
          onClick={() => navigate("none")}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
            activeFolder === "none"
              ? "bg-primary/10 text-primary font-medium"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <Folder className="h-4 w-4 shrink-0" />
          <span className="flex-1">Uncategorised</span>
          <span className="text-xs text-muted-foreground">{uncategorisedCount}</span>
        </button>
      )}

      {/* Divider */}
      {folders.length > 0 && <div className="h-px bg-border mx-3 my-1" />}

      {/* Folders */}
      {folders.map((folder) => {
        const isActive = activeFolder === folder.id;
        const isEditing = editingId === folder.id;
        const count = qrCountByFolder[folder.id] ?? 0;

        if (isEditing) {
          return (
            <div key={folder.id} className="flex items-center gap-1 px-2 py-1">
              <FolderOpen className="h-4 w-4 text-primary shrink-0" />
              <input
                className="flex-1 text-sm border rounded px-2 py-0.5 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleRename(folder.id);
                  if (e.key === "Escape") setEditingId(null);
                }}
                autoFocus
              />
              <button
                onClick={() => handleRename(folder.id)}
                disabled={!!savingEditId}
                className="p-1 text-primary hover:opacity-70"
              >
                {savingEditId === folder.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => setEditingId(null)} className="p-1 text-muted-foreground hover:opacity-70">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        }

        return (
          <div
            key={folder.id}
            className={cn(
              "group flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer",
              isActive
                ? "bg-primary/10 text-primary font-medium"
                : "hover:bg-muted text-muted-foreground hover:text-foreground"
            )}
            onClick={() => navigate(folder.id)}
          >
            {isActive ? <FolderOpen className="h-4 w-4 shrink-0" /> : <Folder className="h-4 w-4 shrink-0" />}
            <span className="flex-1 truncate">{folder.name}</span>
            <span className="text-xs text-muted-foreground group-hover:hidden">{count}</span>
            <div className="hidden group-hover:flex items-center gap-0.5">
              <button
                onClick={(e) => { e.stopPropagation(); setEditingId(folder.id); setEditingName(folder.name); }}
                className="p-0.5 hover:text-foreground"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete(folder.id, folder.name); }}
                disabled={deletingId === folder.id}
                className="p-0.5 hover:text-destructive"
              >
                {deletingId === folder.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
              </button>
            </div>
          </div>
        );
      })}

      {/* New folder */}
      {isCreating ? (
        <div className="flex items-center gap-1 px-2 py-1">
          <Folder className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            className="flex-1 text-sm border rounded px-2 py-0.5 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            value={creatingName}
            onChange={(e) => setCreatingName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
              if (e.key === "Escape") { setIsCreating(false); setCreatingName(""); }
            }}
            placeholder="Folder name"
            autoFocus
          />
          <button
            onClick={handleCreate}
            disabled={savingNew || !creatingName.trim()}
            className="p-1 text-primary hover:opacity-70"
          >
            {savingNew ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          </button>
          <button onClick={() => { setIsCreating(false); setCreatingName(""); }} className="p-1 text-muted-foreground hover:opacity-70">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsCreating(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <Plus className="h-4 w-4 shrink-0" />
          New folder
        </button>
      )}
    </nav>
  );
}
