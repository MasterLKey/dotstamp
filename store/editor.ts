import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import type { QrDesignConfig, QrContent } from "@/lib/qr/types";
import { DEFAULT_DESIGN } from "@/lib/qr/types";

export type EditorStep = "content" | "design" | "download";

interface EditorState {
  // Current step in the creation flow
  step: EditorStep;

  // The content encoded in the QR
  content: QrContent;

  // Design configuration
  design: QrDesignConfig;

  // QR code name (for saving)
  name: string;

  // Whether this is a dynamic code
  isDynamic: boolean;

  // The destination URL for dynamic codes
  destinationUrl: string;

  // Actions
  setStep: (step: EditorStep) => void;
  setContent: (content: QrContent) => void;
  setDesign: (design: Partial<QrDesignConfig>) => void;
  setName: (name: string) => void;
  setIsDynamic: (isDynamic: boolean) => void;
  setDestinationUrl: (url: string) => void;
  resetEditor: () => void;
}

const initialContent: QrContent = { type: "url", url: "https://example.com" };

export const useEditorStore = create<EditorState>()(
  immer((set) => ({
    step: "content",
    content: initialContent,
    design: DEFAULT_DESIGN,
    name: "My QR Code",
    isDynamic: false,
    destinationUrl: "",

    setStep: (step) =>
      set((state) => {
        state.step = step;
      }),

    setContent: (content) =>
      set((state) => {
        state.content = content;
      }),

    setDesign: (partial) =>
      set((state) => {
        Object.assign(state.design, partial);
      }),

    setName: (name) =>
      set((state) => {
        state.name = name;
      }),

    setIsDynamic: (isDynamic) =>
      set((state) => {
        state.isDynamic = isDynamic;
      }),

    setDestinationUrl: (url) =>
      set((state) => {
        state.destinationUrl = url;
      }),

    resetEditor: () =>
      set((state) => {
        state.step = "content";
        state.content = initialContent;
        state.design = DEFAULT_DESIGN;
        state.name = "My QR Code";
        state.isDynamic = false;
        state.destinationUrl = "";
      }),
  }))
);
