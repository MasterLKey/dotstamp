"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QrPreview } from "./QrPreview";
import { ContentPanel } from "./ContentPanel";
import { DesignPanel } from "./DesignPanel";
import { DownloadPanel } from "./DownloadPanel";
import { useEditorStore } from "@/store/editor";
import type { EditorStep } from "@/store/editor";

export function QrEditor() {
  const { step, setStep } = useEditorStore();

  return (
    <div className="flex flex-col lg:flex-row gap-6 w-full max-w-6xl mx-auto px-4">
      {/* Left: controls */}
      <div className="lg:w-96 shrink-0">
        <Tabs
          value={step}
          onValueChange={(v) => setStep(v as EditorStep)}
          className="w-full"
        >
          <TabsList className="w-full grid grid-cols-3 mb-4">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="design">Design</TabsTrigger>
            <TabsTrigger value="download">Download</TabsTrigger>
          </TabsList>

          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <TabsContent value="content" className="mt-0 focus-visible:ring-0">
              <ContentPanel />
            </TabsContent>
            <TabsContent value="design" className="mt-0 focus-visible:ring-0">
              <DesignPanel />
            </TabsContent>
            <TabsContent value="download" className="mt-0 focus-visible:ring-0">
              <DownloadPanel />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Right: live preview */}
      <div className="flex-1 flex items-start justify-center pt-16">
        <div className="sticky top-24">
          <QrPreview />
        </div>
      </div>
    </div>
  );
}
